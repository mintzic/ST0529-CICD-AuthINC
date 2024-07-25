CREATE OR REPLACE FUNCTION delete_notification(IN p_notification_id INT, IN p_user_id INT, IN p_site_id INT)
AS $$
DECLARE
    v_notification_exists BOOLEAN;
    v_delete_access BOOLEAN;
    v_is_recipient BOOLEAN;
BEGIN
    -- Check whether the notification exists or not
    -- If exists, TRUE boolean will be returned to the v_notification_exists variable
    SELECT EXISTS (SELECT * FROM um_notification_user_site WHERE notification_id = p_notification_id) INTO v_notification_exists;
    
    -- If not exist, it will raise an exception
    IF NOT v_notification_exists THEN
        RAISE EXCEPTION 'Notification with id % does not exist', p_notification_id;
    END IF;

    -- Check if the user has a permission to delete the notification
    SELECT EXISTS (
        SELECT * 
        FROM um_user_site_role_permission usrp
        JOIN um_role_permission rp ON usrp.role_permission_id = rp.role_permission_id
        JOIN um_permission p ON rp.permission_id = p.permission_id
        WHERE usrp.user_id = p_user_id AND usrp.site_id = p_site_id AND p.delete_access = TRUE
    ) INTO v_delete_access;

    -- Check if the user is a recipient of the notification
    SELECT EXISTS (
        SELECT * 
        FROM um_notification_user_site nus
        JOIN um_user_site_role_permission usrp ON nus.user_notification_id = usrp.user_site_role_permission_id
        WHERE notification_id = p_notification_id AND usrp.user_id = p_user_id
    ) INTO v_is_recipient;
    

    -- If user does not have an access, it will raise an exception
    IF NOT (v_delete_access OR v_is_recipient) THEN
        RAISE EXCEPTION 'User with id % does not have permission to delete this notification % for site %', p_user_id, p_notification_id, p_site_id;
    END IF;

    -- Delete the notification from the um_notification_user_site table
    DELETE FROM um_notification_user_site WHERE notification_id = p_notification_id;
    RAISE NOTICE 'Notification with id % has been deleted', p_notification_id;

END;
$$ LANGUAGE plpgsql;

