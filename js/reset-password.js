
const requestForm = document.getElementById("request-reset-form");
const newPasswordForm = document.getElementById("new-password-form");
const resetMessage = document.getElementById("reset-message");
const instructions = document.getElementById("reset-instructions");

function showNewPasswordForm() {
    requestForm.hidden = true;
    newPasswordForm.hidden = false;
    instructions.textContent = "Choose a new password.";
}

supabaseClient.auth.onAuthStateChange((event) => {
    if (event === "PASSWORD_RECOVERY") {
        showNewPasswordForm();
    }
});

// Request a password reset email
requestForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const email = document.getElementById("reset-email").value.trim();

    const { error } = await supabaseClient.auth.resetPasswordForEmail(
        email,
        {
            redirectTo:
                window.location.origin + "/passwordreset.html"
        }
    );

    resetMessage.textContent = error
        ? error.message
        : "Check your email for a password reset link.";
});

// Set a new password
newPasswordForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const password = document.getElementById("new-password").value;

    const { error } = await supabaseClient.auth.updateUser({
        password: password
    });

    if (error) {
        resetMessage.textContent = error.message;
        return;
    }

    resetMessage.textContent = "Password updated successfully!";
    newPasswordForm.reset();

    await supabaseClient.auth.signOut();

    window.location.href = "login.html";
});
