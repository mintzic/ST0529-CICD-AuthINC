CREATE OR REPLACE PROCEDURE delete_notification(
    IN p_notification_id INT, 
    IN p_user_id INT,
    IN p_site_id INT
)
LANGUAGE plpgsql
AS $$
DECLARE
    v_notification_exists BOOLEAN;
    v_delete_access BOOLEAN;
    v_is_recipient BOOLEAN;
    v_field_names TEXT[] := '{notification_id, user_notification_id, type_id, content, category_id}';
    v_field_values RECORD;
BEGIN
    -- Check whether the notification exists or not
    -- If exists, TRUE boolean will be returned to the v_notification_exists variable
    SELECT EXISTS (SELECT * FROM um_notification_user_site WHERE notification_id = p_notification_id) INTO v_notification_exists;
    
    -- If not exist, it will raise an exception
    IF NOT v_notification_exists THEN
        RAISE EXCEPTION 'Notification with id % does not exist', p_notification_id;
    END IF;

    -- Check if the user has a permission to delete the notification
    SELECT p.delete_access INTO v_delete_access
    FROM um_permission p
    JOIN um_user_site_role_permission pt ON p.permission_id = pt.role_permission_id
    WHERE pt.user_id = p_user_id AND pt.site_id = p_site_id;

    -- Check if the user is a recipient of the notification
    SELECT EXISTS (
        SELECT *
        FROM um_notification_user_site n
        WHERE n.user_notification_id = p_site_id AND n.notification_id = p_notification_id
    ) INTO v_is_recipient;

    -- If user does not have an access, it will raise an exception
    IF (v_delete_access AND v_is_recipient) THEN
        -- Delete the notification from the um_notification_user_site table
        DELETE FROM um_notification_user_site WHERE notification_id = p_notification_id
        RETURNING 
            notification_id, user_notification_id, type_id, content, category_id
        INTO v_field_values;
        -- Call the delete log
        CALL log_deletion(p_user_id, p_site_id, 'um_notification_user_site', p_notification_id, v_field_names, ARRAY[
            v_field_values.notification_id::INT,
            v_field_values.user_notification_id::INT,
            v_field_values.type_id::INT,
            v_field_values.content::TEXT,
            v_field_values.category_id::INT
        ]);
    ELSE
        RAISE EXCEPTION 'User with id % does not have permission to delete this notification % for site %', p_user_id, p_notification_id, p_site_id;
    END IF;
END;
$$;