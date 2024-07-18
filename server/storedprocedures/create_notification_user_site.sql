CREATE OR REPLACE PROCEDURE create_notification(
    IN p_user_notification_id INTEGER,
    IN p_type_id INTEGER,
    IN p_content TEXT,
    IN p_category_id INTEGER
)
LANGUAGE plpgsql
AS $$
DECLARE
    v_site_id INTEGER;
    v_create_access BOOLEAN;
    v_entity_data JSON;
BEGIN
    -- Check if the user has access to create notification in um_permission and insert into v_create_access and v_site_id
    SELECT pt.create_access, pt.site_id INTO v_create_access, v_site_id
    FROM um_permission p
    JOIN um_user_site_role_permission pt ON p.permission_id = pt.role_permission_id
    WHERE pt.user_id = p_user_notification_id;

    -- Check if the category_id is valid
    IF EXISTS (SELECT 1 FROM um_notification_category WHERE category_id = p_category_id) THEN
        IF v_create_access THEN
            -- Insert the notification into the um_notification_user_site table and convert the inserted data into a JSON object to store in v_entity_data
            INSERT INTO um_notification_user_site (user_notification_id, type_id, content, category_id)
            VALUES (p_user_notification_id, p_type_id, p_content, p_category_id)
            RETURNING row_to_json(um_notification_user_site) INTO v_entity_data;

            -- Call the um_creation_log stored procedure to log the creation of the notification
            CALL um_creation_log(p_user_notification_id, v_site_id, 'um_notification_user_site', v_entity_data->>'notification_id');
        ELSE
            -- Return an error message if access is denied
            RAISE EXCEPTION 'Access Denied for user id: %', p_user_notification_id;
        END IF;
    ELSE
        -- Raise an exception if the category_id is not valid
        RAISE EXCEPTION 'Invalid category_id: %', p_category_id;
    END IF;
END;
$$;