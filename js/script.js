// ==========================================
// USER REGISTRATION
// ==========================================

const signupForm = document.getElementById("signup-form");

if (signupForm) {
    signupForm.addEventListener("submit", async (event) => {
        event.preventDefault();

        const username = document.getElementById("username").value.trim();
        const email = document.getElementById("email").value.trim();
        const password = document.getElementById("password").value;

        const message = document.getElementById("signup-message");
        const button = document.getElementById("signup-button");

        button.disabled = true;
        message.textContent = "Creating your account...";

        try {
            const { data, error } = await supabaseClient.auth.signUp({
                email: email,
                password: password,
                options: {
                    data: {
                        username: username
                    }
                }
            });

            if (error) {
                throw error;
            }

            if (data.session) {
                message.textContent = "Account created successfully!";
                window.location.href = "dashboard.html";
            } else {
                message.textContent =
                    "Account created! Check your email to confirm your account before logging in.";
            }

            signupForm.reset();

        } catch (error) {
            message.textContent = error.message;
        } finally {
            button.disabled = false;
        }
    });
}


// ==========================================
// USER LOGIN
// ==========================================

const loginForm = document.getElementById("login-form");

if (loginForm) {
    loginForm.addEventListener("submit", async (event) => {
        event.preventDefault();

        const email = document.getElementById("email").value.trim();
        const password = document.getElementById("password").value;

        const message = document.getElementById("login-message");
        const button = document.getElementById("login-button");

        button.disabled = true;
        message.textContent = "Logging in...";

        try {
            const { data, error } =
                await supabaseClient.auth.signInWithPassword({
                    email: email,
                    password: password
                });

            if (error) {
                throw error;
            }

            if (data.session) {
                window.location.href = "dashboard.html";
            }

        } catch (error) {
            message.textContent = error.message;
        } finally {
            button.disabled = false;
        }
    });
}


// ==========================================
// DASHBOARD AUTHENTICATION
// ==========================================

async function checkAuth() {
    const { data, error } = await supabaseClient.auth.getUser();

    if (error || !data.user) {
        window.location.replace("login.html");
        return;
    }

    // Show dashboard after authentication succeeds
    document.body.hidden = false;

    console.log("Logged in as:", data.user.email);
}

if (document.body.classList.contains("dashboard-page")) {
    checkAuth();
}

// ==========================================
// LOGOUT
// ==========================================

const logoutButton = document.getElementById("logout-button");

if (logoutButton) {
    logoutButton.addEventListener("click", async () => {
        const { error } = await supabaseClient.auth.signOut();

        if (error) {
            alert(error.message);
            return;
        }

        window.location.replace("login.html");
    });
}


// ==========================================
// WISHLIST CREATION AND DISPLAY
// ==========================================

const createWishlistBtn = document.getElementById("create-wishlist-btn");
const wishlistModal = document.getElementById("wishlist-modal");
const cancelWishlistBtn = document.getElementById("cancel-wishlist-btn");
const wishlistForm = document.getElementById("wishlist-form");
const wishlistGrid = document.getElementById("wishlist-grid");

// Open the modal
if (createWishlistBtn) {
    createWishlistBtn.addEventListener("click", () => {
        wishlistModal.hidden = false;
        document.getElementById("wishlist-name").focus();
    });
}

// Close the modal
if (cancelWishlistBtn) {
    cancelWishlistBtn.addEventListener("click", () => {
        wishlistModal.hidden = true;
        wishlistForm.reset();
        document.getElementById("wishlist-message").textContent = "";
    });
}

// Display wishlists on the dashboard
async function loadWishlists() {
    if (!wishlistGrid) return;

    const { data: { user }, error: authError } =
        await supabaseClient.auth.getUser();

    if (authError || !user) {
        window.location.replace("login.html");
        return;
    }

    const { data: wishlists, error } = await supabaseClient
        .from("wishlists")
        .select("wishlist_id, name, description")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false });

    if (error) {
        console.error("Error loading wishlists:", error);
        wishlistGrid.textContent = "Unable to load wishlists.";
        return;
    }

    wishlistGrid.replaceChildren();

    if (wishlists.length === 0) {
        const empty = document.createElement("div");
        empty.className = "empty-wishlist";

        const heading = document.createElement("h4");
        heading.textContent = "No wishlists yet";

        const description = document.createElement("p");
        description.textContent =
            "Create your first wishlist to start saving your favorite finds.";

        empty.append(heading, description);
        wishlistGrid.appendChild(empty);
        return;
    }


    wishlists.forEach((wishlist) => {
        // Create a clickable wishlist card
        const card = document.createElement("a");
        card.className = "wishlist-card";

        // Pass the wishlist ID to the detail page
        card.href = `wishlist.html?id=${wishlist.wishlist_id}`;

        const title = document.createElement("h4");
        title.textContent = wishlist.name;

        const description = document.createElement("p");
        description.textContent =
            wishlist.description || "Your favorite finds.";

        card.append(title, description);
        wishlistGrid.appendChild(card);
    });

}

// Create a wishlist
if (wishlistForm) {
    wishlistForm.addEventListener("submit", async (event) => {
        event.preventDefault();

        const name = document.getElementById("wishlist-name").value.trim();
        const description =
            document.getElementById("wishlist-description").value.trim();

        const message = document.getElementById("wishlist-message");
        const saveButton = document.getElementById("save-wishlist-btn");

        if (!name) {
            message.textContent = "Please enter a wishlist name.";
            return;
        }

        saveButton.disabled = true;
        message.textContent = "Creating wishlist...";

        try {
            const { data: { user }, error: authError } =
                await supabaseClient.auth.getUser();

            if (authError || !user) {
                throw new Error("Please log in again.");
            }

            const { error } = await supabaseClient
                .from("wishlists")
                .insert({
                    user_id: user.id,
                    name: name,
                    description: description
                });

            if (error) throw error;

            wishlistForm.reset();
            wishlistModal.hidden = true;
            message.textContent = "";

            await loadWishlists();

        } catch (error) {
            console.error("Error creating wishlist:", error);
            message.textContent = error.message;
        } finally {
            saveButton.disabled = false;
        }
    });
}

// Load saved wishlists when the dashboard opens
if (wishlistGrid) {
    loadWishlists();
}


// ==========================================
// INDIVIDUAL WISHLIST PAGE
// ==========================================

async function loadWishlistDetails() {
    const wishlistTitle = document.getElementById("wishlist-title");
    const wishlistDescription = document.getElementById("wishlist-description");

    // Only run on the individual wishlist page
    if (!wishlistTitle) return;

    // Get wishlist ID from URL
    const params = new URLSearchParams(window.location.search);
    const wishlistId = params.get("id");

    if (!wishlistId || !/^\d+$/.test(wishlistId)) {
        wishlistTitle.textContent = "Invalid wishlist";
        return;
    }

    // Get currently logged-in user
    const { data: { user }, error: authError } =
        await supabaseClient.auth.getUser();

    if (authError || !user) {
        window.location.replace("login.html");
        return;
    }

    // Retrieve the selected wishlist
    const { data: wishlist, error } = await supabaseClient
        .from("wishlists")
        .select("wishlist_id, name, description")
        .eq("wishlist_id", wishlistId)
        .eq("user_id", user.id)
        .single();

    if (error || !wishlist) {
        wishlistTitle.textContent = "Wishlist not found";
        wishlistDescription.textContent =
            "This wishlist doesn't exist or you don't have access to it.";

        document.getElementById("add-item-btn").hidden = true;
        return;
    }

    // Display wishlist information
    wishlistTitle.textContent = wishlist.name;
    wishlistDescription.textContent =
        wishlist.description || "Your favorite finds.";

    document.title = wishlist.name + " | Wishlist App";
}

// Load wishlist information when the page opens
if (document.getElementById("wishlist-title")) {
    loadWishlistDetails();
}


// ==========================================
// EDIT AND DELETE WISHLIST
// ==========================================

const editWishlistBtn = document.getElementById("edit-wishlist-btn");
const deleteWishlistBtn = document.getElementById("delete-wishlist-btn");

if (editWishlistBtn && deleteWishlistBtn) {
    const wishlistId = new URLSearchParams(
        window.location.search
    ).get("id");

    const editModal = document.getElementById("edit-wishlist-modal");
    const deleteModal = document.getElementById("delete-wishlist-modal");

    const editForm = document.getElementById("edit-wishlist-form");
    const editMessage = document.getElementById("edit-wishlist-message");
    const deleteMessage = document.getElementById("delete-wishlist-message");

    const saveBtn = document.getElementById("save-edit-btn");
    const confirmDeleteBtn = document.getElementById("confirm-delete-btn");

    // Open Edit Modal and load current details
    editWishlistBtn.addEventListener("click", async () => {
        const { data: { user }, error: authError } =
            await supabaseClient.auth.getUser();

        if (authError || !user) return;

        const { data, error } = await supabaseClient
            .from("wishlists")
            .select("name, description")
            .eq("wishlist_id", wishlistId)
            .eq("user_id", user.id)
            .single();

        if (error || !data) {
            alert("Unable to load wishlist.");
            return;
        }

        document.getElementById("edit-wishlist-name").value = data.name;
        document.getElementById("edit-wishlist-description").value =
            data.description || "";

        editMessage.textContent = "";
        editModal.hidden = false;
    });

    // Cancel editing
    document.getElementById("cancel-edit-btn")
        .addEventListener("click", () => {
            editModal.hidden = true;
        });

    // Save updated wishlist
    editForm.addEventListener("submit", async (event) => {
        event.preventDefault();

        const name = document.getElementById("edit-wishlist-name")
            .value.trim();

        const description = document.getElementById(
            "edit-wishlist-description"
        ).value.trim();

        if (!name) {
            editMessage.textContent = "Wishlist name is required.";
            return;
        }

        saveBtn.disabled = true;
        editMessage.textContent = "Saving changes...";

        try {
            const { data: { user }, error: authError } =
                await supabaseClient.auth.getUser();

            if (authError || !user) {
                throw new Error("Please log in again.");
            }

            const { data, error } = await supabaseClient
                .from("wishlists")
                .update({ name, description })
                .eq("wishlist_id", wishlistId)
                .eq("user_id", user.id)
                .select("wishlist_id")
                .maybeSingle();

            if (error) throw error;
            if (!data) throw new Error("Wishlist was not updated.");

            editModal.hidden = true;
            await loadWishlistDetails();

        } catch (error) {
            editMessage.textContent = error.message;
        } finally {
            saveBtn.disabled = false;
        }
    });

    // Open delete confirmation
    deleteWishlistBtn.addEventListener("click", () => {
        deleteMessage.textContent = "";
        deleteModal.hidden = false;
    });

    // Cancel deletion
    document.getElementById("cancel-delete-btn")
        .addEventListener("click", () => {
            deleteModal.hidden = true;
        });

    // Confirm deletion
    confirmDeleteBtn.addEventListener("click", async () => {
        confirmDeleteBtn.disabled = true;
        deleteMessage.textContent = "Deleting wishlist...";

        try {
            const { data: { user }, error: authError } =
                await supabaseClient.auth.getUser();

            if (authError || !user) {
                throw new Error("Please log in again.");
            }

            const { data, error } = await supabaseClient
                .from("wishlists")
                .delete()
                .eq("wishlist_id", wishlistId)
                .eq("user_id", user.id)
                .select("wishlist_id")
                .maybeSingle();

            if (error) throw error;
            if (!data) throw new Error("Wishlist was not deleted.");

            window.location.replace("dashboard.html");

        } catch (error) {
            deleteMessage.textContent = error.message;
            confirmDeleteBtn.disabled = false;
        }
    });
}


// ==========================================
// CHILD PROFILES
// ==========================================

const addChildBtn = document.getElementById("add-child-btn");
const childModal = document.getElementById("child-modal");
const childForm = document.getElementById("child-form");
const childrenGrid = document.getElementById("children-grid");

// Open Add Child popup
if (addChildBtn) {
    addChildBtn.addEventListener("click", () => {
        document.getElementById("child-message").textContent = "";
        childModal.hidden = false;
    });
}

// Close popup
const cancelChildBtn = document.getElementById("cancel-child-btn");

if (cancelChildBtn) {
    cancelChildBtn.addEventListener("click", () => {
        childModal.hidden = true;
        childForm.reset();
    });
}

// Load children from Supabase
async function loadChildren() {
    if (!childrenGrid) return;

    const { data: { user }, error: authError } =
        await supabaseClient.auth.getUser();

    if (authError || !user) {
        window.location.replace("login.html");
        return;
    }

    const { data: children, error } = await supabaseClient
        .from("children")
        .select("child_id, first_name, age")
        .eq("parent_id", user.id)
        .order("created_at", { ascending: true });

    if (error) {
        console.error(error);
        childrenGrid.textContent = "Unable to load children.";
        return;
    }

    childrenGrid.replaceChildren();

    if (children.length === 0) {
        childrenGrid.textContent = "No children added yet.";
        return;
    }

    children.forEach((child) => {

        const card = document.createElement("a");
        card.className = "child-card";
        const avatars = ["🎄", "🦌", "⛄", "🍪", "🎁", "🔔"];
        const avatar = avatars[Number(child.child_id) % avatars.length];
        card.style.setProperty("--child-avatar", `"${avatar}"`);
        card.href = `child-details.html?id=${child.child_id}`;


        const name = document.createElement("h4");
        name.textContent = child.first_name;

        const age = document.createElement("p");
        age.textContent = child.age !== null
            ? `Age ${child.age}`
            : "Age not provided";

        card.append(name, age);
        childrenGrid.appendChild(card);
    });
}

// Save child profile
if (childForm) {
    childForm.addEventListener("submit", async (event) => {
        event.preventDefault();

        const firstName =
            document.getElementById("child-name").value.trim();

        const ageInput =
            document.getElementById("child-age").value;

        const age = ageInput === "" ? null : Number(ageInput);

        const message = document.getElementById("child-message");
        const saveButton = document.getElementById("save-child-btn");

        if (!firstName || firstName.length > 50 ||
            (age !== null && (!Number.isInteger(age) || age < 1 || age > 17))) {
            message.textContent = "Please enter valid child details.";
            return;
        }

        saveButton.disabled = true;
        message.textContent = "Saving...";

        try {
            const { data: { user }, error: authError } =
                await supabaseClient.auth.getUser();

            if (authError || !user) {
                throw new Error("Please log in again.");
            }

            const { error } = await supabaseClient
                .from("children")
                .insert({
                    parent_id: user.id,
                    first_name: firstName,
                    age: age
                });

            if (error) throw error;

            childForm.reset();
            childModal.hidden = true;
            message.textContent = "";

            await loadChildren();

        } catch (error) {
            message.textContent = error.message;
        } finally {
            saveButton.disabled = false;
        }
    });
}

// Load child profiles on the dashboard
if (childrenGrid) {
    loadChildren();
}

// ==========================================
// LETTER PAGE AUTHENTICATION
// ==========================================

if (document.body.classList.contains("letter-page")) {
    async function checkLetterAuth() {
        const { data: { user }, error } =
            await supabaseClient.auth.getUser();

        if (error || !user) {
            window.location.replace("login.html");
            return;
        }

        document.body.hidden = false;
    }

    checkLetterAuth();
}


// ==========================================
// LOAD CHILDREN INTO LETTER DROPDOWN
// ==========================================

const letterChildSelect = document.getElementById("letter-child");

async function loadLetterChildren() {
    if (!letterChildSelect) return;

    const { data: { user }, error: authError } =
        await supabaseClient.auth.getUser();

    if (authError || !user) {
        window.location.replace("login.html");
        return;
    }

    const { data: children, error } = await supabaseClient
        .from("children")
        .select("child_id, first_name")
        .eq("parent_id", user.id)
        .order("first_name", { ascending: true });

    if (error) {
        console.error("Error loading children:", error);
        return;
    }

    letterChildSelect.innerHTML =
        '<option value="">Select a child</option>';

    children.forEach((child) => {
        const option = document.createElement("option");

        option.value = child.child_id;
        option.textContent = child.first_name;

        letterChildSelect.appendChild(option);
    });

    // Select a child automatically if passed in URL
    const params = new URLSearchParams(window.location.search);
    const childId = params.get("child");

    if (childId) {
        letterChildSelect.value = childId;
    }
    letterChildSelect.dispatchEvent(new Event("change"));
}

if (letterChildSelect) {
    loadLetterChildren();
}


// ==========================================
// LETTER SIGNATURE
// ==========================================

const childDropdown = document.getElementById("letter-child");
const letterSignature = document.getElementById("letter-signature");

if (childDropdown && letterSignature) {
    function updateLetterSignature() {
        const selectedOption =
            childDropdown.options[childDropdown.selectedIndex];

        letterSignature.textContent = childDropdown.value
            ? selectedOption.textContent + " ❤️"
            : "";
    }

    childDropdown.addEventListener("change", updateLetterSignature);

    // Update after child options have loaded
    updateLetterSignature();
}


// ==========================================
// SEND LETTER TO SANTA
// ==========================================

const santaLetterForm = document.getElementById("santa-letter-form");

if (santaLetterForm) {
    santaLetterForm.addEventListener("submit", async (event) => {
        event.preventDefault();

        const childId = document.getElementById("letter-child").value;
        const letterText = document.getElementById("letter-text").value.trim();

        const message = document.getElementById("letter-message");
        const sendButton = document.getElementById("send-letter-btn");

        // Validate form
        if (!childId || !letterText) {
            message.textContent =
                "Please select your name and write a letter first.";
            return;
        }

        sendButton.disabled = true;
        message.textContent = "Sending your letter to the North Pole...";

        try {
            // Verify signed-in parent
            const { data: { user }, error: authError } =
                await supabaseClient.auth.getUser();

            if (authError || !user) {
                throw new Error("Please log in again.");
            }

            // Confirm child belongs to this parent
            const { data: child, error: childError } =
                await supabaseClient
                    .from("children")
                    .select("child_id")
                    .eq("child_id", childId)
                    .eq("parent_id", user.id)
                    .single();

            if (childError || !child) {
                throw new Error("Unable to verify child profile.");
            }


            // Save letter to Supabase and get its ID
            const { data: savedLetter, error } = await supabaseClient
                .from("santa_letters")
                .insert({
                    child_id: child.child_id,
                    letter_text: letterText,
                    status: "pending"
                })
                .select("letter_id, child_id")
                .single();

            if (error) throw error;

            console.log("Saved letter:", savedLetter);


            // Send the saved letter to Gemini
            const { data: aiResult, error: aiError } =
                await supabaseClient.functions.invoke("santa-ai", {
                    body: {
                        letter: letterText
                    }
                });

            if (aiError) {
                console.error("Gemini error:", aiError);
                message.textContent =
                    "Your letter was saved, but the gift requests couldn't be processed.";
                return;
            }


            // Save Santa's AI-generated reply to this letter
            if (typeof aiResult?.reply === "string" && aiResult.reply.trim()) {
                const { error: replyError } = await supabaseClient
                    .from("santa_letters")
                    .update({
                        santa_reply: aiResult.reply.trim()
                    })
                    .eq("letter_id", savedLetter.letter_id)
                    .eq("child_id", savedLetter.child_id);

                if (replyError) {
                    console.error("Error saving Santa's reply:", replyError);
                    message.textContent =
                        "Your letter was saved, but Santa's reply couldn't be saved.";
                    return;
                }
            }


            // Display extracted gifts in the console for testing
            console.log("Letter ID:", savedLetter.letter_id);
            console.log("Child ID:", savedLetter.child_id);
            console.log("Extracted gifts:", aiResult.gifts);


            // Save Gemini's extracted gifts to Supabase
            if (!Array.isArray(aiResult?.gifts)) {
                message.textContent =
                    "Your letter was saved, but the gift list could not be processed.";
                return;
            }

            const giftsToSave = [...new Map(
                aiResult.gifts
                    .filter(gift => typeof gift === "string")
                    .map(gift => gift.trim())
                    .filter(Boolean)
                    .map(gift => [gift.toLowerCase(), gift])
            ).values()].map(gift => ({
                child_id: savedLetter.child_id,
                letter_id: savedLetter.letter_id,
                gift_name: gift
            }));

            if (giftsToSave.length > 0) {
                const { error: giftError } = await supabaseClient
                    .from("gift_requests")
                    .insert(giftsToSave);

                if (giftError) {
                    console.error("Error saving gifts:", giftError);
                    message.textContent =
                        "Your letter was saved, but its gifts could not be saved.";
                    return;
                }
            }

            console.log("Gifts saved to Supabase:", giftsToSave);


            // Success
            message.textContent =
                "Your letter has arrived at the North Pole! 🎄";

            document.getElementById("letter-text").value = "";

        } catch (error) {
            console.error("Error sending letter:", error);
            message.textContent = error.message;
        } finally {
            sendButton.disabled = false;
        }
    });
}


// ==========================================
// DASHBOARD - RECENT LETTERS
// ==========================================

async function loadRecentLetters() {
    const lettersContainer = document.getElementById("recent-letters");
    if (!lettersContainer) return;

    const { data: { user }, error: authError } =
        await supabaseClient.auth.getUser();

    if (authError || !user) {
        window.location.replace("login.html");
        return;
    }

    // Get parent's children
    const { data: children, error: childrenError } =
        await supabaseClient
            .from("children")
            .select("child_id, first_name")
            .eq("parent_id", user.id);

    if (childrenError) {
        console.error(childrenError);
        lettersContainer.textContent = "Unable to load letters.";
        return;
    }

    const childIds = children.map(child => child.child_id);

    if (childIds.length === 0) {
        lettersContainer.textContent = "No letters received yet.";
        return;
    }

    // Get letters belonging to those children
    const { data: letters, count, error } = await supabaseClient
        .from("santa_letters")
        .select("letter_id, child_id, status, created_at", { count: "exact" })
        .in("child_id", childIds)
        .order("created_at", { ascending: false })
        .limit(3);

    if (error) {
        console.error(error);
        lettersContainer.textContent = "Unable to load letters.";
        return;
    }

    // Update Letters Received counter
    const lettersCount = document.getElementById("letters-count");

    if (lettersCount) {
        lettersCount.textContent = count ?? letters.length;
    }

    lettersContainer.replaceChildren();

    if (letters.length === 0) {
        lettersContainer.textContent = "No letters received yet.";
        return;
    }

    // Show recent letters
    letters.forEach(letter => {
        const child = children.find(c => c.child_id === letter.child_id);

        const card = document.createElement("a");
        card.className = "recent-letter-card";
        card.href = `letter-details.html?id=${letter.letter_id}`;

        const title = document.createElement("h4");
        title.textContent =
            `${child?.first_name || "Child"}'s Letter to Santa`;

        const date = document.createElement("p");
        date.textContent = new Date(letter.created_at)
            .toLocaleDateString();



        card.append(title, date,);
        lettersContainer.appendChild(card);
    });
}

// Load letters when dashboard opens
if (document.getElementById("recent-letters")) {
    loadRecentLetters();
}


// ==========================================
// LETTER DETAILS PAGE
// ==========================================

async function loadLetterDetails() {
    const title = document.getElementById("letter-details-title");

    if (!title) return;

    const params = new URLSearchParams(window.location.search);
    const letterId = params.get("id");

    const { data: { user }, error: authError } =
        await supabaseClient.auth.getUser();

    if (authError || !user) {
        window.location.replace("login.html");
        return;
    }

    document.body.hidden = false;

    if (!letterId || !/^\d+$/.test(letterId)) {
        title.textContent = "Invalid letter";
        return;
    }

    
    const { data: letter, error } = await supabaseClient
        .from("santa_letters")
        .select("letter_id, child_id, letter_text, santa_reply, created_at")
        .eq("letter_id", letterId)
        .maybeSingle();


    if (error || !letter) {
        title.textContent = "Letter not found";
        return;
    }

    const { data: child, error: childError } =
        await supabaseClient
            .from("children")
            .select("first_name")
            .eq("child_id", letter.child_id)
            .eq("parent_id", user.id)
            .maybeSingle();

    if (childError || !child) {
        title.textContent = "Letter not found";
        return;
    }

    title.textContent = `${child.first_name}'s Letter to Santa`;

    document.getElementById("letter-details-date").textContent =
        new Date(letter.created_at).toLocaleDateString("en-US", {
            year: "numeric",
            month: "long",
            day: "numeric"
        });

    document.getElementById("letter-details-text").textContent =
        letter.letter_text;

    document.getElementById("letter-details-signature").textContent =
        child.first_name + " ❤️";

    
    // Display Santa's saved reply
    const santaReplySection =
        document.getElementById("santa-reply-section");

    const santaReplyText =
        document.getElementById("santa-reply-text");

    if (santaReplySection && santaReplyText) {
        if (letter.santa_reply?.trim()) {
            santaReplyText.textContent = letter.santa_reply;
            santaReplySection.hidden = false;
        } else {
            santaReplySection.hidden = true;
        }
    }


    document.title =
        `${child.first_name}'s Letter | Letters to Santa`;

    const deleteButton = document.getElementById("delete-letter-btn");
    const deleteStatus = document.getElementById("delete-letter-status");

    deleteButton.hidden = false;

    deleteButton.addEventListener("click", async () => {
        if (deleteButton.disabled) return;

        const confirmed = window.confirm(
            "Remove this letter from your mailbox? This will also remove its gift requests and cannot be undone."
        );
        if (!confirmed) return;

        deleteButton.disabled = true;
        deleteStatus.textContent = "Deleting letter…";

        try {
            const { error } = await supabaseClient.rpc("delete_santa_letter", {
                target_letter_id: String(letter.letter_id)
            });

            if (error) throw error;
            window.location.replace("all-letters.html");
        } catch {
            deleteStatus.textContent = "Could not delete this letter. Please try again.";
            deleteButton.disabled = false;
        }
    });
}

if (document.getElementById("letter-details-title")) {
    loadLetterDetails();
}


// ==========================================
// ALL LETTERS PAGE
// ==========================================

async function loadAllLetters() {
    const lettersList = document.getElementById("all-letters-list");

    // Only run on the All Letters page
    if (!lettersList) return;

    // Check logged-in parent
    const {data: {user}, error: authError} =
        await supabaseClient.auth.getUser();

    if (authError || !user) {
        window.location.replace("login.html");
        return;
    }

    // Get this parent's children
    const {data: children, error: childrenError} =
        await supabaseClient
            .from("children")
            .select("child_id, first_name")
            .eq("parent_id", user.id);

    if (childrenError) {
        console.error(childrenError);
        lettersList.textContent = "Unable to load letters.";
        return;
    }

    if (children.length === 0) {
        lettersList.textContent = "No letters received yet.";
        return;
    }

    // Get all letters for these children
    const childIds = children.map(child => child.child_id);

    const {data: letters, error} = await supabaseClient
        .from("santa_letters")
        .select("letter_id, child_id, created_at")
        .in("child_id", childIds)
        .order("created_at", {ascending: false});

    if (error) {
        console.error(error);
        lettersList.textContent = "Unable to load letters.";
        return;
    }

    // Display actual number of letters
    const lettersCount = document.getElementById("all-letters-count");
    lettersCount.textContent =
        `${letters.length} ${letters.length === 1 ? "letter" : "letters"}`;

    // Clear existing content
    lettersList.replaceChildren();

    if (letters.length === 0) {
        lettersList.textContent = "No letters received yet.";
        return;
    }

    // Create clickable letter cards
    const lettersByChild = new Map();

    for (const letter of letters) {
        if (!lettersByChild.has(letter.child_id)) {
            lettersByChild.set(letter.child_id, []);
        }
        lettersByChild.get(letter.child_id).push(letter);
    }

    const childrenById = new Map(
        children.map(child => [child.child_id, child.first_name])
    );

    const formatDate = new Intl.DateTimeFormat("en-US", {
        dateStyle: "long",
        timeStyle: "short"
    });

    for (const [childId, childLetters] of lettersByChild) {
        const name = childrenById.get(childId) || "Child";
        const count = childLetters.length;

        const mailbox = document.createElement("section");
        mailbox.className = "letter-mailbox";

        const heading = document.createElement("h2");
        heading.textContent = `${name} · ${count} ${count === 1 ? "letter" : "letters"}`;

        const lights = document.createElement("div");
        lights.className = "gift-string-lights mailbox-lights";
        lights.setAttribute("aria-hidden", "true");

        for (let bulb = 0; bulb < 6; bulb++) {
            lights.append(document.createElement("span"));
        }

        const header = document.createElement("div");
        header.className = "mailbox-heading";
        header.append(heading, lights);

        const cards = document.createElement("div");
        cards.className = "mailbox-envelopes";

        for (const letter of childLetters) {
            const card = document.createElement("a");
            card.className = "mailbox-envelope";
            card.href = `letter-details.html?id=${encodeURIComponent(letter.letter_id)}`;

            const icon = document.createElement("span");
            icon.textContent = "✉";
            icon.setAttribute("aria-hidden", "true");

            const details = document.createElement("div");
            const title = document.createElement("h3");
            title.textContent = `${name}’s Letter to Santa`;

            const date = document.createElement("time");
            date.dateTime = letter.created_at;
            date.textContent = formatDate.format(new Date(letter.created_at));

            const arrow = document.createElement("span");
            arrow.textContent = "›";
            arrow.setAttribute("aria-hidden", "true");

            details.append(title, date);
            card.append(icon, details, arrow);
            cards.append(card);
        }

        mailbox.append(header, cards);
        lettersList.append(mailbox);
    }

}

// Load letters when this page opens
if (document.getElementById("all-letters-list")) {
    loadAllLetters();
}


// ==========================================
// CHILD DETAILS PAGE
// ==========================================

async function loadChildDetails() {
    const childName = document.getElementById("child-details-name");

    // Only run on the child details page
    if (!childName) return;

    // Check that the parent is logged in
    const {data: {user}, error: authError} =
        await supabaseClient.auth.getUser();

    if (authError || !user) {
        window.location.replace("login.html");
        return;
    }

    // Get the selected child's ID from the URL
    const params = new URLSearchParams(window.location.search);
    const childId = params.get("id");

    document.body.hidden = false;

    if (!childId || !/^\d+$/.test(childId)) {
        childName.textContent = "Invalid child profile";
        return;
    }

    // Retrieve this child from Supabase
    const {data: child, error} = await supabaseClient
        .from("children")
        .select("child_id, first_name, age")
        .eq("child_id", childId)
        .eq("parent_id", user.id)
        .maybeSingle();

    if (error || !child) {
        childName.textContent = "Child not found";
        return;
    }

    // Display the child's information
    childName.textContent = child.first_name;
    document.getElementById("child-details-age").textContent =
        child.age !== null ? `Age ${child.age}` : "";

    document.getElementById("child-info-name").textContent =
        child.first_name;

    document.getElementById("child-info-age").textContent =
        child.age !== null ? child.age : "Not provided";


    // Edit Child functionality
    const editButton = document.getElementById("edit-child-btn");
    const editForm = document.getElementById("edit-child-form");
    const cancelButton = document.getElementById("cancel-edit-child-btn");
    const nameInput = document.getElementById("edit-child-name");
    const ageInput = document.getElementById("edit-child-age");
    const editMessage = document.getElementById("edit-child-message");

    editButton.addEventListener("click", () => {
        nameInput.value = child.first_name;
        ageInput.value = child.age ?? "";
        editMessage.textContent = "";
        editForm.hidden = false;
        editButton.hidden = true;
    });

    cancelButton.addEventListener("click", () => {
        editForm.hidden = true;
        editButton.hidden = false;
    });

    editForm.addEventListener("submit", async (event) => {
        event.preventDefault();

        const newName = nameInput.value.trim();
        const newAge = ageInput.value === "" ? null : Number(ageInput.value);

        if (!newName || (newAge !== null &&
            (!Number.isInteger(newAge) || newAge < 1 || newAge > 17))) {
            editMessage.textContent = "Please enter a valid name and age.";
            return;
        }

        const saveButton = document.getElementById("save-child-btn");
        saveButton.disabled = true;
        editMessage.textContent = "Saving changes...";

        const {data: updatedChild, error: updateError} = await supabaseClient
            .from("children")
            .update({
                first_name: newName,
                age: newAge
            })
            .eq("child_id", child.child_id)
            .eq("parent_id", user.id)
            .select("child_id, first_name, age")
            .single();

        saveButton.disabled = false;

        if (updateError) {
            console.error(updateError);
            editMessage.textContent = "Unable to save changes.";
            return;
        }

        // Update the information displayed on the page
        child.first_name = updatedChild.first_name;
        child.age = updatedChild.age;

        childName.textContent = child.first_name;

        document.getElementById("child-details-age").textContent =
            child.age !== null ? `Age ${child.age}` : "";

        document.getElementById("child-info-name").textContent =
            child.first_name;

        document.getElementById("child-info-age").textContent =
            child.age !== null ? child.age : "Not provided";

        // Update letter card titles to show the new name
        document.querySelectorAll("#child-letters-list .recent-letter-card h4")
            .forEach(title => {
                title.textContent = `${child.first_name}'s Letter to Santa`;
            });

        editForm.hidden = true;
        editButton.hidden = false;
    });


    // ==========================================
    // DELETE CHILD
    // ==========================================

    const deleteButton = document.getElementById("delete-child-btn");

    deleteButton.addEventListener("click", async () => {
        const confirmed = window.confirm(
            `Are you sure you want to delete ${child.first_name}'s profile?\n\n` +
            "This will permanently delete their letters and associated gift lists. " +
            "This action cannot be undone."
        );

        if (!confirmed) return;

        deleteButton.disabled = true;

        const {data: deletedChild, error: deleteError} = await supabaseClient
            .from("children")
            .delete()
            .eq("child_id", child.child_id)
            .eq("parent_id", user.id)
            .select("child_id")
            .maybeSingle();

        if (deleteError || !deletedChild) {
            console.error("Unable to delete child:", deleteError);
            alert("Unable to delete this child. Please try again.");
            deleteButton.disabled = false;
            return;
        }

        window.location.href = "dashboard.html";
    });


    // Retrieve this child's letters
    const {data: letters, error: lettersError} =
        await supabaseClient
            .from("santa_letters")
            .select("letter_id, created_at")
            .eq("child_id", child.child_id)
            .order("created_at", {ascending: false});

    const lettersList = document.getElementById("child-letters-list");

    if (lettersError) {
        console.error(lettersError);
        lettersList.textContent = "Unable to load letters.";
        return;
    }

    document.getElementById("child-letters-count").textContent =
        `${letters.length} ${letters.length === 1 ? "letter" : "letters"}`;

    lettersList.replaceChildren();

    if (letters.length === 0) {
        lettersList.textContent = "No letters submitted yet.";
        return;
    }

    // Create clickable letter cards
    letters.forEach(letter => {
        const card = document.createElement("a");
        card.className = "recent-letter-card";
        card.href = `letter-details.html?id=${letter.letter_id}`;

        const title = document.createElement("h4");
        title.textContent = `${child.first_name}'s Letter to Santa`;

        const date = document.createElement("p");
        date.textContent = new Date(letter.created_at)
            .toLocaleDateString("en-US", {
                year: "numeric",
                month: "long",
                day: "numeric"
            });

        card.append(title, date);
        lettersList.appendChild(card);
    });
}

// Run only on child-details.html
if (document.getElementById("child-details-name")) {
    loadChildDetails();
}

/* ==========================================
   DASHBOARD — GIFT REQUESTS
========================================== */

async function loadDashboardGifts() {
    const container = document.getElementById("all-gifts")
        || document.getElementById("dashboard-gifts");

    if (!container) return;

    const {data: {user}, error: authError} =
        await supabaseClient.auth.getUser();

    if (authError || !user) {
        window.location.replace("login.html");
        return;
    }

    // Get this parent's children
    const {data: children, error: childrenError} =
        await supabaseClient
            .from("children")
            .select("child_id, first_name")
            .eq("parent_id", user.id);

    if (childrenError) {
        console.error(childrenError);
        container.textContent = "Unable to load gifts.";
        return;
    }

    if (children.length === 0) {
        container.textContent = "No gift requests yet.";
        return;
    }

    // Get gifts belonging to these children
    const childIds = children.map(child => child.child_id);

    const {data: gifts, error: giftsError} =
        await supabaseClient
            .from("gift_requests")
            .select("gift_id, child_id, gift_name, purchased")
            .in("child_id", childIds)
            .order("created_at", {ascending: false});

    if (giftsError) {
        console.error(giftsError);
        container.textContent = "Unable to load gifts.";
        return;
    }

    container.replaceChildren();

    const giftTotals = new Map();
    const giftBoxes = new Map();

    function updateGiftTotals() {
        const purchased = gifts.filter(gift => gift.purchased).length;
        const total = gifts.length;
        const percent = total
            ? Math.round((purchased / total) * 100)
            : 0;

        const dashboardValues = {
            "gifts-count": total,
            "purchased-count": purchased,
            "purchased-label": purchased,
            "remaining-label": total - purchased,
            "progress-percent": `${percent}%`,
            "progress-fraction": `${purchased} of ${total}`
        };

        for (const [id, value] of Object.entries(dashboardValues)) {
            const element = document.getElementById(id);
            if (element) element.textContent = value;
        }

        const progressBar = document.getElementById("progress-bar");

        if (progressBar) {
            progressBar.style.width = `${percent}%`;

        }
        const progressCircle = document.getElementById("progress-circle");
        if (progressCircle) {
            progressCircle.style.setProperty("--gift-progress", `${percent}%`);
        }
        for (const [childId, label] of giftTotals) {
            const childGifts = gifts.filter(
                gift => gift.child_id === childId
            );

            const bought = childGifts.filter(
                gift => gift.purchased
            ).length;

            const count = childGifts.length;
            const giftLabel = count === 1 ? "gift" : "gifts";
            label.textContent =
                `${count} ${giftLabel} · ${bought} purchased · ${count - bought} still to buy`;
        }
    }

    // Create gift sections for each child
    for (const child of children) {
        const box = document.createElement("section");
        box.className = "santa-panel child-gift-box";

        const lights = document.createElement("div");
        lights.className = "gift-string-lights";
        lights.setAttribute("aria-hidden", "true");

        for (let bulb = 0; bulb < 12; bulb++) {
            lights.append(document.createElement("span"));
        }

        const name = document.createElement("h2");
        const avatars = ["🎄", "🦌", "⛄", "🍪", "🎁", "🔔"];
        const avatar = avatars[Number(child.child_id) % avatars.length];
        name.textContent = `${avatar} ${child.first_name}`;

        const items = document.createElement("div");
        items.className = "wishlist-grid";

        if (!gifts.some(gift => gift.child_id === child.child_id)) {
            const empty = document.createElement("p");
            empty.textContent = "No gift requests yet.";
            items.append(empty);
        }

        const totals = document.createElement("p");

        giftTotals.set(child.child_id, totals);

        box.append(lights, name, totals, items);
        container.append(box);

        giftBoxes.set(child.child_id, items);
    }

    updateGiftTotals();

    // Display each gift
    gifts.forEach(gift => {
        const child = children.find(
            c => c.child_id === gift.child_id
        );

        const card = document.createElement("div");
        card.className = "wishlist-card";

        const title = document.createElement("h4");
        title.textContent = gift.gift_name;

        const childName = document.createElement("p");
        childName.textContent =
            `For: ${child?.first_name || "Unknown"}`;

        // Shopping links
        const shoppingLinks = document.createElement("div");
        shoppingLinks.className = "gift-shopping-links";

        const query = encodeURIComponent(gift.gift_name);

        const amazonLink = document.createElement("a");
        amazonLink.href = `https://www.amazon.com/s?k=${query}`;
        amazonLink.textContent = "Search Amazon";
        amazonLink.target = "_blank";
        amazonLink.rel = "noopener noreferrer";

        const targetLink = document.createElement("a");
        targetLink.href =
            `https://www.target.com/s?searchTerm=${query}`;
        targetLink.textContent = "Search Target";
        targetLink.target = "_blank";
        targetLink.rel = "noopener noreferrer";

        shoppingLinks.append(amazonLink, targetLink);

        card.append(title, childName, shoppingLinks);

        // Purchased checkbox — works on BOTH pages
        const label = document.createElement("label");
        label.className = "gift-purchase-toggle";

        const checkbox = document.createElement("input");
        checkbox.type = "checkbox";
        checkbox.checked = Boolean(gift.purchased);
        checkbox.setAttribute(
            "aria-label",
            `Purchased: ${gift.gift_name}`
        );

        const status = document.getElementById("gift-list-status");

        // Show purchased styling immediately
        card.classList.toggle("gift-purchased", checkbox.checked);

        checkbox.addEventListener("change", async () => {
            const purchased = checkbox.checked;
            checkbox.disabled = true;

            if (status) {
                status.textContent = "Saving purchase status…";
            }

            try {
                const {data, error} = await supabaseClient
                    .from("gift_requests")
                    .update({purchased})
                    .eq("gift_id", gift.gift_id)
                    .eq("child_id", gift.child_id)
                    .select("purchased")
                    .single();

                if (error) throw error;

                gift.purchased = data.purchased;
                updateGiftTotals();

                if (status) {
                    status.textContent = "Purchase status saved.";
                }

            } catch (error) {
                console.error("Unable to save purchase status:", error);

                if (status) {
                    status.textContent =
                        "Could not save purchase status. Please try again.";
                } else {
                    alert("Could not save purchase status. Please try again.");
                }

            } finally {
                checkbox.checked = Boolean(gift.purchased);
                card.classList.toggle(
                    "gift-purchased",
                    checkbox.checked
                );
                checkbox.disabled = false;
            }
        });

        label.append(checkbox, " Purchased");
        card.append(label);

        giftBoxes.get(gift.child_id)?.append(card);
    });
}

// Load gifts on the Dashboard or Gift List page
if (
    document.getElementById("all-gifts") ||
    document.getElementById("dashboard-gifts")
) {
    loadDashboardGifts();
}