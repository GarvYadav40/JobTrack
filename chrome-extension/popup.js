
const API_URL = "https://jobtrack-api-byvw.onrender.com/api";

document.addEventListener("DOMContentLoaded", async () => {

    const loginSection = document.getElementById("loginSection");
    const jobSection = document.getElementById("jobSection");
    const message = document.getElementById("message");

    // Check whether a token already exists
    const stored = await chrome.storage.local.get(["token", "user"]);

    if (stored.token && stored.user) {
        showJobSection(stored.user);
    } else {
        showLoginSection();
    }

    // Extract job details from the current tab
    // Extract job details from the current tab
    const tabs = await chrome.tabs.query({
        active: true,
        currentWindow: true
    });

    if (tabs[0] && tabs[0].url) {

        const currentUrl = tabs[0].url;

        // Chrome internal pages cannot be accessed
        if (currentUrl.startsWith("http://") ||
            currentUrl.startsWith("https://")) {

            document.getElementById("jobUrl").value = currentUrl;

            try {
                const result = await chrome.scripting.executeScript({
                    target: { tabId: tabs[0].id },

                    func: () => {

                        const currentJobId = new URL(window.location.href)
                            .searchParams.get("currentJobId");

                        let role = "";

                        if (currentJobId) {
                            const jobLink = document.querySelector(
                                `a[href*="/jobs/view/${currentJobId}"]`
                            );

                            if (jobLink) {
                                role = jobLink.innerText.trim();
                            }
                        }

                        let company = "";

                        const companyLink = document.querySelector(
                            'a[aria-label^="Company,"]'
                        );

                        if (companyLink) {
                            company = companyLink.getAttribute("aria-label")
                                .replace("Company,", "")
                                .trim();
                        }

                        return { role, company };
                    }
                });

                document.getElementById("role").value =
                    result[0].result.role || "";

                document.getElementById("company").value =
                    result[0].result.company || "";

            } catch (error) {
                console.error("Job extraction failed:", error);
            }
        }
    }


    // Login
    document.getElementById("loginBtn").addEventListener("click", async () => {

        const email = document.getElementById("email").value.trim();
        const password = document.getElementById("password").value;

        if (!email || !password) {
            message.textContent = "Enter email and password.";
            return;
        }

        try {
            message.textContent = "Logging in...";

            const response = await fetch(`${API_URL}/auth/login`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({ email, password })
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.error || "Login failed");
            }

            // Store JWT and user information
            await chrome.storage.local.set({
                token: data.token,
                user: data.user
            });

            document.getElementById("password").value = "";

            message.textContent = "Login successful!";

            showJobSection(data.user);

        } catch (error) {
            message.textContent = error.message;
        }
    });

    // Save job
    document.getElementById("saveBtn").addEventListener("click", async () => {

        const company = document.getElementById("company").value.trim();
        const role = document.getElementById("role").value.trim();
        const job_url = document.getElementById("jobUrl").value.trim();

        const stored = await chrome.storage.local.get("token");

        if (!company || !role) {
            message.textContent = "Enter company and role.";
            return;
        }

        if (!stored.token) {
            showLoginSection();
            message.textContent = "Please log in again.";
            return;
        }

        try {
            message.textContent = "Saving job...";

            const response = await fetch(`${API_URL}/applications`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${stored.token}`
                },
                body: JSON.stringify({
                    company,
                    role,
                    job_url,
                    status: "Applied"
                })
            });

            const data = await response.json();

            if (response.status === 401) {
                await chrome.storage.local.remove(["token", "user"]);
                showLoginSection();
                message.textContent = "Session expired. Please log in again.";
                return;
            }

            if (!response.ok) {
                throw new Error(data.message || data.error || "Failed to save job");
            }

            message.textContent = "Job saved successfully!";

        } catch (error) {
            message.textContent = error.message;
        }
    });

    // Logout
    document.getElementById("logoutBtn").addEventListener("click", async () => {

        await chrome.storage.local.remove(["token", "user"]);

        document.getElementById("password").value = "";

        showLoginSection();

        message.textContent = "Logged out successfully.";
    });

    function showLoginSection() {
        loginSection.style.display = "block";
        jobSection.style.display = "none";
    }

    function showJobSection(user) {
        loginSection.style.display = "none";
        jobSection.style.display = "block";

        document.getElementById("userInfo").textContent =
            `Logged in as ${user.email}`;
    }

});
