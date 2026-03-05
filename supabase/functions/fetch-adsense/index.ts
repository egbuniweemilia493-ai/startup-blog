import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.39.7";

interface AdSenseReport {
    date: string;
    impressions: number;
    clicks: number;
    earnings: number;
    ctr: number;
    rpm: number;
}

Deno.serve(async (req) => {
    // Check for authorization (e.g. Cron secret or internal call)
    const authHeader = req.headers.get("Authorization");
    const internalSecret = Deno.env.get("INTERNAL_FUNCTION_SECRET");

    if (internalSecret && authHeader !== `Bearer ${internalSecret}`) {
        return new Response(JSON.stringify({ error: "Unauthorized" }), { status: 401 });
    }

    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    try {
        // 1. Get credentials from env
        const clientId = Deno.env.get("ADSENSE_CLIENT_ID");
        const clientSecret = Deno.env.get("ADSENSE_CLIENT_SECRET");
        const refreshToken = Deno.env.get("ADSENSE_REFRESH_TOKEN");

        if (!clientId || !clientSecret || !refreshToken) {
            throw new Error("Missing AdSense credentials in environment variables.");
        }

        // 2. Get Access Token from Refresh Token
        const tokenResponse = await fetch("https://oauth2.googleapis.com/token", {
            method: "POST",
            headers: { "Content-Type": "application/x-www-form-urlencoded" },
            body: new URLSearchParams({
                client_id: clientId,
                client_secret: clientSecret,
                refresh_token: refreshToken,
                grant_type: "refresh_token",
            }),
        });

        const tokenData = await tokenResponse.json();
        if (tokenData.error) {
            throw new Error(`Token Refresh Error: ${tokenData.error_description || tokenData.error}`);
        }

        const accessToken = tokenData.access_token;

        // 3. Fetch AdSense Data (e.g., for yesterday)
        const yesterday = new Date();
        yesterday.setDate(yesterday.getDate() - 1);
        const dateStr = yesterday.toISOString().split("T")[0]; // YYYY-MM-DD

        // Note: This URL and query might vary based on the specific AdSense API version/view
        // This is a representative example for the AdSense Management API
        const adsenseResponse = await fetch(
            `https://adsense.googleapis.com/v2/accounts/${Deno.env.get("ADSENSE_ACCOUNT_ID")}/reports:generate?startDate=${dateStr}&endDate=${dateStr}&metrics=IMPRESSIONS,CLICKS,ESTIMATED_EARNINGS&dimensions=DATE`,
            {
                headers: { Authorization: `Bearer ${accessToken}` },
            }
        );

        const reportData = await adsenseResponse.json();

        if (reportData.error) {
            throw new Error(`AdSense API Error: ${reportData.error.message}`);
        }

        // 4. Parse and Upsert into Supabase
        // Assuming reportData.rows contains the data
        const row = reportData.rows?.[0];
        if (row) {
            const impressions = parseInt(row.cells[1].value) || 0;
            const clicks = parseInt(row.cells[2].value) || 0;
            const earnings = parseFloat(row.cells[3].value) || 0;
            const ctr = impressions > 0 ? (clicks / impressions) * 100 : 0;
            const rpm = impressions > 0 ? (earnings / impressions) * 1000 : 0;

            const report: AdSenseReport = {
                date: dateStr,
                impressions,
                clicks,
                earnings,
                ctr,
                rpm,
            };

            const { error: upsertError } = await supabase
                .from("adsense_reports")
                .upsert(report, { onConflict: "date" });

            if (upsertError) throw upsertError;
        }

        return new Response(
            JSON.stringify({ message: `Successfully updated AdSense data for ${dateStr}` }),
            { headers: { "Content-Type": "application/json" } }
        );
    } catch (error) {
        console.error("AdSense Sync Error:", error);
        return new Response(JSON.stringify({ error: error.message }), {
            status: 500,
            headers: { "Content-Type": "application/json" },
        });
    }
});
