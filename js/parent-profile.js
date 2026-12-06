async function loadParentProfile() {
    const form = document.getElementById("parent-profile-form");
    const status = document.getElementById("parent-profile-status");
    const username = document.getElementById("parent-username");
    const email = document.getElementById("parent-email");
    const saveButton = form.querySelector('button[type="submit"]');

    const { data, error } = await supabaseClient.auth.getUser();

    if (error || !data?.user) {
        status.textContent = "Unable to load your profile. Please sign in again.";
        return;
    }

    let savedUsername = data.user.user_metadata?.username ?? "";

    username.value = savedUsername;
    email.value = data.user.email ?? "";
    form.hidden = false;
    status.textContent = "";

    function updateSaveButton() {
        const value = username.value.trim();
        saveButton.disabled =
            !value || value.length > 50 || value === savedUsername;
    }

    username.addEventListener("input", () => {
        status.textContent = "";
        updateSaveButton();
    });

    updateSaveButton();

    form.addEventListener("submit", async (event) => {
        event.preventDefault();
        if (saveButton.disabled) return;

        const newUsername = username.value.trim();

        saveButton.disabled = true;
        username.disabled = true;
        status.textContent = "Saving profile…";

        try {
            const { error } = await supabaseClient.auth.updateUser({
                data: { username: newUsername }
            });
            if (error) throw error;

            savedUsername = newUsername;
            username.value = newUsername;
            status.textContent = "Profile saved.";
        } catch {
            status.textContent = "Unable to save your profile. Please try again.";
        } finally {
            username.disabled = false;
            updateSaveButton();
        }
    });
}

loadParentProfile();