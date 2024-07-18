CREATE OR REPLACE PROCEDURE create_notification(
    IN p_user_notification_id INTEGER,
    IN p_type_id INTEGER,
    IN p_content TEXT,
    IN p_category_type TEXT
)
LANGUAGE plpgsql
AS $$
DECLARE
    v_category_id INTEGER;
    v_site_id INTEGER;
    v_create_access BOOLEAN;
    v_entity_data JSON;
BEGIN
    -- Check if the user has access to create notification in um_permission and insert into v_create_access and v_site_id
    SELECT pt.create_access, pt.site_id INTO v_create_access, v_site_id
    FROM um_permission p
    JOIN um_user_site_role_permission pt ON p.permission_id = pt.role_permission_id
    WHERE pt.user_id = p_user_notification_id;

    -- Check if the category_type is not valid
    IF NOT EXISTS (SELECT 1 FROM um_notification_category WHERE category_type = p_category_type) THEN
        IF v_create_access THEN
            -- Call the create_notification_category stored procedure to create the notification category
            CALL create_notification_category(p_category_type);
        ELSE
            -- Raise an exception if the user does not have create access
            RAISE EXCEPTION 'Access Denied for user id: %', p_user_notification_id;
        END IF;
    END IF;

    -- Get the category_id from um_notification_category after ensuring it exists
    SELECT category_id INTO v_category_id FROM um_notification_category WHERE category_type = p_category_type;

    -- Insert the notification into the um_notification_user_site table and convert the inserted data into a JSON object to store in v_entity_data
    INSERT INTO um_notification_user_site (user_notification_id, type_id, content, category_id)
    VALUES (p_user_notification_id, p_type_id, p_content, v_category_id)
    RETURNING row_to_json(um_notification_user_site) INTO v_entity_data;

    -- Call the um_creation_log stored procedure to log the creation of the notification
    CALL um_creation_log(p_user_notification_id, v_site_id, 'um_notification_user_site', v_entity_data->>'notification_id');
END;
$$;