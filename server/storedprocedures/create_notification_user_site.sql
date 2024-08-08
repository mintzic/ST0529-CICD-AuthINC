CREATE OR REPLACE PROCEDURE create_notification(
    IN p_user_notification_id INT,
    IN p_user_id INTEGER,  -- Get the current user_id
    IN p_site_id INTEGER,  -- Get the current site_id
    IN p_type_name TEXT,
    IN p_content TEXT,
    IN p_category_name TEXT
)
LANGUAGE plpgsql
AS $$
DECLARE
    v_record_id INTEGER;
    v_type_id INTEGER;
    v_category_id INTEGER;
    v_create_access BOOLEAN;
    v_entity_data JSON;
BEGIN
    -- Check if the user's role is 'User_SuperAdmin'
    SELECT EXISTS (
        SELECT 1
        FROM um_user_site_role_permission usrp
        JOIN um_role_permission rp ON usrp.role_permission_id = rp.role_permission_id
        JOIN um_role r ON rp.role_id = r.role_id
        WHERE usrp.user_id = p_user_id AND r.role_name = 'User_SuperAdmin'
    ) INTO v_create_access;

    -- Else check if the user is the owner or admin of the site
    IF NOT v_create_access THEN
        SELECT EXISTS (
            SELECT 1
            FROM um_user_site_role_permission usrp
            JOIN um_role_permission rp ON usrp.role_permission_id = rp.role_permission_id
            JOIN um_role r ON rp.role_id = r.role_id
            WHERE usrp.user_id = p_user_id AND usrp.site_id = p_site_id AND r.role_name IN ('User_SiteAdmin', 'User_SiteOwner')
        ) INTO v_create_access;
    END IF;

-- Check permissions for the user
    IF v_create_access THEN
    -- Continue if the user has create access
    -- Check if the type_name is not valid
        IF NOT EXISTS (SELECT 1 FROM um_notification_type WHERE type_name = p_type_name) THEN
        -- Call the create_notification_type stored procedure to create the notification type
            CALL create_notification_type(p_type_name, p_user_id, p_site_id);
        END IF;

    -- Check if the category_name is not valid
        IF NOT EXISTS (SELECT 1 FROM um_notification_category WHERE category_name = p_category_name) THEN
            -- Call the create_notification_category stored procedure to create the notification category
            CALL create_notification_category(p_category_name, p_user_id, p_site_id);
        END IF;

        -- Get the category_id from um_notification_category after ensuring it exists
        SELECT category_id INTO v_category_id FROM um_notification_category WHERE category_name = p_category_name;
        -- Get the type_id from um_notification_type after ensuring it exists
        SELECT type_id INTO v_type_id FROM um_notification_type WHERE type_name = p_type_name;

        -- Insert the notification into the um_notification_user_site table and convert the inserted data into a JSON object to store in v_entity_data
        INSERT INTO um_notification_user_site (user_notification_id, type_id, content, category_id)
        VALUES (p_user_notification_id, v_type_id, p_content, v_category_id)
        RETURNING row_to_json(um_notification_user_site), notification_id INTO v_entity_data, v_record_id;
        
        -- Call the log_creation stored procedure to log the creation of the notification
        -- CALL log_creation(p_user_id, p_site_id, 'um_notification_user_site', v_entity_data->>'notification_id');
    ELSE
    -- Raise an exception if the user does not have create access
        RAISE EXCEPTION 'Access Denied in create notification for user id: %', p_user_id;
    END IF;
END;
$$;