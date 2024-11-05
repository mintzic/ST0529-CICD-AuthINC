CREATE OR REPLACE PROCEDURE delete_notification_type(
    IN p_type_id INT,
    IN p_site_id INT,
    IN p_user_id INT
)
LANGUAGE plpgsql
AS $$
DECLARE
    v_type_exists BOOLEAN;
    v_in_use BOOLEAN;
    v_delete_access BOOLEAN;
    v_notification_type RECORD;
    v_field_names TEXT[] := ARRAY['type_id', 'type_name'];
    v_field_values TEXT[];
    v_index INT;
BEGIN
    -- Check whether the notification type exists
    SELECT EXISTS (SELECT 1 FROM um_notification_type WHERE type_id = p_type_id) 
    INTO v_type_exists;
    
    -- If it does not exist, raise an exception
    IF NOT v_type_exists THEN
        RAISE EXCEPTION 'Type with id % does not exist', p_type_id;
    END IF;

    -- Check if the notification type is in use
    SELECT EXISTS (SELECT 1 FROM um_notification_user_site WHERE type_id = p_type_id)
    INTO v_in_use;

    -- If the notification type is in use, raise an exception
    IF v_in_use THEN
        RAISE EXCEPTION 'Type with id % is in use and cannot be deleted', p_type_id;
    END IF;

    -- Check if the user's role is 'User_SuperAdmin'
    SELECT EXISTS (
        SELECT 1
        FROM um_user_site_role_permission usrp
        JOIN um_role_permission rp ON usrp.role_permission_id = rp.role_permission_id
        JOIN um_role r ON rp.role_id = r.role_id
        WHERE usrp.user_id = p_user_id AND r.role_name = 'User_SuperAdmin'
    ) INTO v_delete_access;

    -- Else check if the user is the owner or admin of the site
    IF NOT v_delete_access THEN
        SELECT EXISTS (
            SELECT 1
            FROM um_user_site_role_permission usrp
            JOIN um_role_permission rp ON usrp.role_permission_id = rp.role_permission_id
            JOIN um_role r ON rp.role_id = r.role_id
            WHERE usrp.user_id = p_user_id AND usrp.site_id = p_site_id AND r.role_name IN ('User_SiteAdmin', 'User_SiteOwner')
        ) INTO v_delete_access;
    END IF;

    -- If the user has access, delete the notification type and log the deletion
    IF v_delete_access THEN
        -- Delete the notification type from the um_notification_type table and get the deleted row
        DELETE FROM um_notification_type 
        WHERE type_id = p_type_id
        RETURNING 
            type_id, type_name
        INTO 
            v_notification_type;

        -- Extract field values into an array
        v_field_values := ARRAY[
            to_jsonb(v_notification_type.type_id)::TEXT,
            to_jsonb(v_notification_type.type_name)::TEXT
        ];

        -- Loop through fields and log each one
        FOR v_index IN 1..array_length(v_field_names, 1) LOOP
            CALL log_deletion(
                p_user_id::INT, 
                p_site_id::INT, 
                'um_notification_type'::VARCHAR, 
                p_type_id::VARCHAR, 
                v_field_names[v_index]::VARCHAR, 
                v_field_values[v_index]::JSONB
            );
        END LOOP;
    ELSE
        RAISE EXCEPTION 'User with id % does not have permission to delete this type % for site %', p_user_id, p_type_id, p_site_id;
    END IF;
END;
$$;
