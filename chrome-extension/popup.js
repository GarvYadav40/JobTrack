

document.addEventListener("DOMContentLoaded", async () => {

    const tabs = await chrome.tabs.query({
        active: true,
        currentWindow: true
    });

    if (tabs[0]) {

        document.getElementById("jobUrl").value = tabs[0].url || "";

        try {
            const result = await chrome.scripting.executeScript({
                target: { tabId: tabs[0].id },
                

func: () => {

    // Extract job role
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

    // Extract company name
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

            document.getElementById("role").value = result[0].result.role || "";
            document.getElementById("company").value = result[0].result.company || "";

        } catch (error) {
            console.error("Title extraction failed:", error);
        }
    }

});


document.getElementById("saveBtn").addEventListener("click", async () => {

    const company = document.getElementById("company").value.trim();
    const role = document.getElementById("role").value.trim();
    const job_url = document.getElementById("jobUrl").value.trim();
    const token = document.getElementById("token").value.trim();
    const message = document.getElementById("message");

    if (!company || !role || !token) {
        message.textContent = "Please fill all required fields!";
        return;
    }

    try {
        const response = await fetch("http://localhost:3000/api/applications", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "Authorization": `Bearer ${token}`
            },
            body: JSON.stringify({
                company,
                role,
                job_url,
                status: "Applied"
            })
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Failed to save job");
        }

        message.textContent = "Job saved successfully!";
        
    } catch (error) {
        message.textContent = error.message;
    }

});
