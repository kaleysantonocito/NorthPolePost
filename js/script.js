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
