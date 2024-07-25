CREATE OR REPLACE PROCEDURE create_notification(
    IN p_user_notification_array_of_id INT[],
    IN p_site_id INTEGER,  -- Get the current site_id
    IN p_type_name TEXT,
    IN p_content TEXT,
    IN p_category_type TEXT
) RETURNS INT[][]
LANGUAGE plpgsql
AS $$
DECLARE
    v_user_id INTEGER;
    v_record_id INTEGER;
    v_new_array_row INT[] := '{}';
    v_array_of_record_id INT[][] := '{}';
    v_user_notification_id INTEGER;
    v_type_id INTEGER;
    v_category_id INTEGER;
    v_site_id INTEGER;
    v_create_access BOOLEAN;
    v_entity_data JSON;
BEGIN
    FOREACH v_user_notification_id IN ARRAY p_user_notification_array_of_id
    LOOP

    -- Check if the user has access to create notification in um_permission and insert into v_create_access and v_site_id
        SELECT pt.user_id, p.create_access, pt.site_id INTO v_user_id, v_create_access, v_site_id
        FROM um_permission p
        JOIN um_user_site_role_permission pt ON p.permission_id = pt.role_permission_id
        WHERE pt.user_id = v_user_notification_id;

    -- Check permissions for the user
        IF v_site_id = p_site_id AND v_create_access THEN
        -- Continue if the user has create access
        -- Check if the type_name is not valid
            IF NOT EXISTS (SELECT 1 FROM um_notification_type WHERE type_name = p_type_name) THEN
            -- Call the create_notification_type stored procedure to create the notification type
                CALL create_notification_type(p_type_name, v_user_notification_id, p_site_id);
            END IF;

        -- Check if the category_type is not valid
        IF NOT EXISTS (SELECT 1 FROM um_notification_category WHERE category_type = p_category_type) THEN
            -- Call the create_notification_category stored procedure to create the notification category
            CALL create_notification_category(p_category_type, v_user_notification_id, p_site_id);
        END IF;
        ELSE
        -- Raise an exception if the user does not have create access
             EXCEPTION 'Access Denied for user id: %', v_user_notification_id;
        END IF;

        -- Get the category_id from um_notification_category after ensuring it exists
        SELECT category_id INTO v_category_id FROM um_notification_category WHERE category_type = p_category_type;
        -- Get the type_id from um_notification_type after ensuring it exists
        SELECT type_id INTO v_type_id FROM um_notification_type WHERE type_name = p_type_name;

        -- Insert the notification into the um_notification_user_site table and convert the inserted data into a JSON object to store in v_entity_data
        INSERT INTO um_notification_user_site (user_notification_id, type_id, content, category_id)
        VALUES (v_user_notification_id, v_type_id, p_content, v_category_id)
        RETURNING row_to_json(um_notification_user_site) INTO v_entity_data,
                  p_user_notification_id INTO v_record_id;

        -- Call the um_creation_log stored procedure to log the creation of the notification
        CALL um_creation_log(v_user_notification_id, v_site_id, 'um_notification_user_site', v_entity_data->>'notification_id');
        
        v_new_array_row := array_append(v_new_array_row, v_record_id);
        v_new_array_row := array_append(v_new_array_row, v_user_id);

        v_array_of_record_id := array_append(v_array_of_record_id, v_new_array_row);

        v_new_array_row := ARRAY[]::INTEGER[];
        RAISE NOTICE 'Array after reset: %', v_new_array_row;
    END LOOP;

    RETURN v_array_of_record_id;
END;
$$;