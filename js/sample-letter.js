const sampleLetter = "I helped decorate the tree this year. I really want a purple scooter and a LEGO flower set.";
function sampleStorageKey(userId) {
    return `santa-class-demo:${userId}`;
}

async function setupSampleLetter(form) {
    const childSelect = document.getElementById("letter-child");
    const letterText = document.getElementById("letter-text");
    const message = document.getElementById("letter-message");
    const send = document.getElementById("send-letter-btn");
    const { data: { user }, error: authError } = await supabaseClient.auth.getUser();
    if (authError || !user) return;

    const { data: children, error } = await supabaseClient.from("children")
        .select("child_id, first_name").eq("parent_id", user.id).order("created_at");

    if (error || !children.length) {
        message.textContent = error
            ? "Could not load child profiles. Refresh to try again."
            : "Go back to the dashboard and add a child first.";
        send.disabled = true;
        return;
    }

    for (const child of children) {
        childSelect.add(new Option(child.first_name, child.child_id));
    }
    if (children.length === 1) childSelect.selectedIndex = 1;

    document.getElementById("use-sample-letter").addEventListener("click", () => {
        letterText.value = sampleLetter;
        letterText.focus();
    });

    form.addEventListener("submit", (event) => {
        event.preventDefault();
        const child = children.find((profile) => String(profile.child_id) === childSelect.value);
        if (!child) {
            message.textContent = "Choose a child first.";
            return;
        }
        if (!letterText.value.trim()) {
            message.textContent = "Write your letter before sending.";
            return;
        }

        try {
            sessionStorage.setItem(sampleStorageKey(user.id), JSON.stringify({
                child: child.first_name,
                sentAt: new Date().toISOString(),
                letter: letterText.value.trim()
            }));
            message.textContent = "Your letter reached the North Pole!";
            form.reset();
            send.disabled = true;
        } catch {
            message.textContent = "This tab could not save the demo result.";
        }
    });
}

async function showSampleGifts(container) {
    const { data: { user }, error } = await supabaseClient.auth.getUser();
    if (error || !user) return;

    const key = sampleStorageKey(user.id);
    const stored = sessionStorage.getItem(key);
    if (!stored) return;

    const record = JSON.parse(stored);
    const recent = document.getElementById("recent-letters");
    if (record.letter) {
        recent.textContent = "Gemini is reading the letter…";
        try {
            const { data: { session } } = await supabaseClient.auth.getSession();
            if (session?.user.id !== user.id) throw new Error("Sign in again to process the letter.");
            const { data: result, error: invokeError } = await supabaseClient.functions.invoke("santa-ai", {
                body: { letter: record.letter }
            });
            if (invokeError) {
                const details = await invokeError.context?.json?.().catch(() => null);
                throw new Error(details?.error || "Hosted Santa AI is unavailable. Refresh to retry.");
            }
            if (sessionStorage.getItem(key) !== stored) return;
            record.gifts = result.gifts;
            record.reply = result.reply;
            delete record.letter;
            sessionStorage.setItem(key, JSON.stringify(record));
        } catch (error) {
            recent.textContent = error instanceof TypeError
                ? "Could not reach the hosted Gemini function. Refresh to retry."
                : error.message;
            return;
        }
    }

    const { child, sentAt, gifts, reply } = record;
    if (!Array.isArray(gifts)) return;
    const summary = document.createElement("p");
    summary.textContent = `${child} · ${new Date(sentAt).toLocaleDateString()} · ${gifts.length} gift request${gifts.length === 1 ? "" : "s"}`;
    const santaReply = document.createElement("p");
    santaReply.textContent = `Santa’s reply: ${reply}`;
    recent.replaceChildren(summary, santaReply);

    for (const gift of gifts) {
        const card = document.createElement("article");
        card.className = "child-card";
        const heading = document.createElement("h4");
        heading.textContent = gift;
        card.append(heading);

        const query = encodeURIComponent(gift);
        const stores = [
            ["Search Amazon", `https://www.amazon.com/s?k=${query}`],
            ["Search Target", `https://www.target.com/s?searchTerm=${query}`]
        ];
        for (const [label, href] of stores) {
            const row = document.createElement("p");
            const link = document.createElement("a");
            link.href = href;
            link.textContent = label;
            row.append(link);
            card.append(row);
        }
        container.append(card);
    }

    container.hidden = gifts.length === 0;
    document.getElementById("letters-count").textContent = "1";
    document.getElementById("gifts-count").textContent = String(gifts.length);
    document.getElementById("remaining-label").textContent = String(gifts.length);
    document.getElementById("progress-fraction").textContent = `0 of ${gifts.length}`;
}

const sampleForm = document.getElementById("santa-letter-form");
if (sampleForm) setupSampleLetter(sampleForm);

const sampleContainer = document.getElementById("sample-letter-gifts");
if (sampleContainer) showSampleGifts(sampleContainer);
