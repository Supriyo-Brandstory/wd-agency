"use server";

export async function sendToMondayCRM(data) {
    try {
        const apiToken = process.env.MONDAY_API_KEY;
        if (!apiToken) {
            console.error("MONDAY_API_KEY is not defined in environment variables");
            return { success: false, error: "MONDAY_API_KEY missing" };
        }

        // Board and Group IDs
        const boardId = process.env.MONDAY_CONTACT_BOARD_ID || "5026985125";
        const groupId = process.env.MONDAY_CONTACT_GROUP_ID || "topics";

        const serviceMap = {
            web: "Web Development",
            app: "App Development",
            software: "Software Development"
        };

        // Monday CRM requires specific object structures for different column types
        const columnValues = {
            // Email column
            email_mm1491ef: {
                email: data.emailAddress,
                text: data.emailAddress,
            },
            // Phone column
            phone_mm141pxr: {
                phone: data.phoneNumber || "",
            },
            // Text column (Company SPOC)
            text_mm14r7a8: data.fullName || "",

            // Dropdown column: Service
            dropdown_mm14wkvb: {
                labels: [serviceMap[data.serviceInterestedIn] || "Web Development"]
            },
            
            // Long Text column: Message
            long_text_mm14f104: {
                text: data.projectDetails || ""
            },
            
            // Dropdown column: Budget Range
            dropdown_mm1492bh: {
                labels: [data.projectBudget || ""]
            },
        };

        const query = `
          mutation CreateEnquiryItem($boardId: ID!, $groupId: String!, $itemName: String!, $columnValues: JSON!) {
            create_item(
              board_id: $boardId,
              group_id: $groupId,
              item_name: $itemName,
              column_values: $columnValues
            ) {
              id
            }
          }
        `;

        const variables = {
            boardId: boardId,
            groupId: groupId,
            itemName: data.companyName || data.fullName || "New Enquiry",
            columnValues: JSON.stringify(columnValues)
        };


        const response = await fetch("https://api.monday.com/v2", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                Authorization: apiToken,
                "API-Version": "2024-10",
            },
            body: JSON.stringify({ query, variables }),
        });

        const responseText = await response.text();
        let result;
        try {
            result = JSON.parse(responseText);
        } catch (e) {
            console.error("Invalid response from Monday API:", responseText);
            return { success: false, error: "Invalid JSON response from Monday API" };
        }

        // Logging for debugging (visible in server logs)
        console.log("Monday CRM Push - Data:", JSON.stringify(columnValues, null, 2));
        console.log("Monday CRM Push - Response:", JSON.stringify(result, null, 2));

        if (result.errors) {
            console.error("Monday CRM API Errors:", JSON.stringify(result.errors, null, 2));
            return { success: false, error: result.errors[0]?.message || "Monday API error" };
        }

        const itemId = result?.data?.create_item?.id;
        if (!itemId) {
            return { success: false, error: "Failed to create item in Monday CRM" };
        }

        return { success: true, itemId: String(itemId) };

    } catch (error) {
        console.error("Monday API Catch Error:", error);
        return { success: false, error: error.message };
    }
}