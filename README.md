# Task Walkthrough
    Create an account
    Sign out & sign back in
    Manage roads (insert road)
    View roads
    Traffic check (check spam folder)
    - Could take awhile to recieve email since it only checks every 2 hours currently
    - & it has to actually have new traffic when it checks to send a email
    - Will add a photo of emails i've gotten in canvas submission comment

# Dependencies
    "@supabase/supabase-js": "^2.119.2",
    "leaflet": "^1.9.4",
    "react": "^19.3.1",
    "react-bootstrap": "^2.10.10",
    "react-dom": "^19.3.1",
    "react-leaflet": "^5.0.0",
    "react-router-dom": "^7.18.6"

# Backend Connection
    VITE_SUPABASE_URL=https://your-project.supabase.co
    VITE_SUPABASE_PUBLISHABLE_KEY=your-supabase-publishable-key
    - Will put these in canvas submission comment
    - Create .env file in root and insert them there for running code

# Build
    npm install
    install dependencies
    npm run dev

# Backend Info

# External APIs Used
    traffic API: https://docs.tomtom.com/traffic-api/documentation/tomtom-maps/v1/traffic-flow/flow-segment-data
    email service: https://www.emailjs.com/

# Custom Backend Code

# traffic-check - runs every 2 hours right now to preserve free recourses on a cron job

    // Setup type definitions for built-in Supabase Runtime APIs
    import { createClient } from "npm:@supabase/supabase-js@2";
    import "jsr:@supabase/functions-js/edge-runtime.d.ts";

    const supabase = createClient(Deno.env.get("SUPABASE_URL"), Deno.env.get("SUPA_PRIV_KEY"));

    Deno.serve(async () => {
    try {
        // get roads
        const {data: roads, error: er} = await supabase.from("road").select("*");

        if(er) {
        console.error("Error with get all roads query");
        return new Response("Fail");
        }

        console.log(roads);

        for(let road of roads) {
        let lat = road.gps_point.coordinates[1];
        let long = road.gps_point.coordinates[0];
        
        // external traffic API
        let trafficResponse = await fetch(`https://api.tomtom.com/traffic/services/4/flowSegmentData/absolute/10/json?point=${lat},${long}&unit=mph`, {
            headers: {
            "TomTom-Api-Key": Deno.env.get("TOMTOM_KEY")
        }});

        let traffic = await trafficResponse.json();
        // trafficMarker == threshold to decide if there is traffic or not
        // if current traffic < 85% of the free flow speed == traffic
        let trafficMarker = traffic.flowSegmentData.freeFlowSpeed * .85;

        // console.log(`${road.name} - current speed = ${traffic.flowSegmentData.currentSpeed} & traffic marker = ${trafficMarker}`);

        // if traffic and not already busy
        if(traffic.flowSegmentData.currentSpeed < trafficMarker && road.status != "busy") {
            console.log(`Traffic on road == ${road.name}`);
            await sendEmails(road);

            // update road status to busy
            let {data: updateData, error: updateError} = await supabase.from("road").update({status: "busy"}).eq("id", road.id).select();

            if(updateError) {
            console.error(`Update failed for ${road.name} - yes traffic condition`, error);
            }
            else if(updateData.length === 0) {
            console.warn(`No row updated for road ${road.name} - yes traffic condition`);
            }
        }
        // if no traffic and road marked busy
        else if(traffic.flowSegmentData.currentSpeed >= trafficMarker && road.status == "busy") {
            console.log(`No traffic on road == ${road.name}`);

            // update road status to clear
            let {data: updateData, error: updateError} = await supabase.from("road").update({status: "clear"}).eq("id", road.id).select();

            if(updateError) {
            console.error(`Update failed for ${road.name} - no traffic condition`, error);
            }
            else if(updateData.length === 0) {
            console.warn(`No row updated for road ${road.name} - no traffic condition`);
            }
        }
        else {
            console.log(`Road == ${road.name} has no traffic & is already set to clear`);
        }
        }
        return new Response("Success");
    }
    catch(logicError) {
        console.error(`Error in main logic block - ${logicError.message}`);
    }
    });

    async function sendEmails(road) {
    try {
        let users = null;

        // get all users with the road
        const {data: emails, error: e} = await supabase.from("profile_to_road").select("profile(email)").eq("road_id", road.id);

        if (e) {
        console.error(`Get users for road query failed on ${road.name}`);
        return;
        }
        else {
        // extract emails from users
        users = emails.map((row) => row.profile.email);
        }

        // console.log(users);

        // initialize data object for email api
        let emailData = {
        service_id: Deno.env.get("EMAIL_SERVICE_ID"),
        template_id: Deno.env.get("EMAIL_TEMPLATE_ID"),
        user_id: Deno.env.get("EMAIL_PUBLIC_KEY"),
        accessToken: Deno.env.get("EMAIL_PRIVATE_KEY"),
        template_params: {
            user: "",
            message: `Traffic starting on road - ${road.name}`
        }
        };

        // send email to each user
        // reuse the same emailData object, just replace template_params.user each time with user email
        for(let user of users) {
        emailData.template_params.user = user;
        let emailResponse = await fetch("https://api.emailjs.com/api/v1.0/email/send", {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(emailData)
        });

        if (!emailResponse.ok) {
            console.error(`Error sending email to ${user} - ${emailResponse.status}`);
        }
        else {
            console.log(`Email sent to ${user} successfully`);
        }
        }
    }
    catch(emailError) {
        console.error(`Error in email block - ${emailError.message}`);
    }
    }

# create_profile_for_new_auth_user

    begin
        insert into public.profile (id, first_name, last_name, email)
        values (
            new.id,
            new.raw_user_meta_data ->> 'first_name',
            new.raw_user_meta_data ->> 'last_name',
            new.email
        );

        return new;
    end;

# add_monitored_road

    DECLARE
        new_road public.road%ROWTYPE;
    BEGIN
        -- Validate the user and submitted data.
        IF auth.uid() IS NULL THEN
            RAISE EXCEPTION 'Not authenticated';
        END IF;

        IF p_name IS NULL OR trim(p_name) = ''
            OR p_latitude IS NULL OR p_longitude IS NULL
            OR p_latitude NOT BETWEEN -90 AND 90
            OR p_longitude NOT BETWEEN -180 AND 180
        THEN
            RAISE EXCEPTION 'Invalid road name or coordinates';
        END IF;

        -- Create the road.
        INSERT INTO public.road (name, gps_point)
        VALUES (
            trim(p_name),
            extensions.ST_MakePoint(p_longitude, p_latitude)
        )
        RETURNING * INTO new_road;

        -- Associate the road with the current user.
        INSERT INTO public.profile_to_road (profile_id, road_id)
        VALUES (auth.uid(), new_road.id);

        RETURN NEXT new_road;
    END;