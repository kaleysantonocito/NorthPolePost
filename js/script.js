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
