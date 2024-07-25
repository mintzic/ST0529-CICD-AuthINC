CREATE OR REPLACE FUNCTION delete_task(IN p_task_id INT, IN p_user_id INT, IN p_site_id INT)
AS $$
DECLARE
    v_task_exists BOOLEAN;
    v_delete_access BOOLEAN;
    -- If site id is in payload, it will be stored in this variable
    v_site_id INT;
BEGIN

    -- Check whether the task exists or not
    SELECT EXISTS (SELECT * FROM um_task WHERE task_id = p_task_id) INTO v_task_exists;
    
    -- If not exist, it will raise an exception
    IF NOT v_task_exists THEN
        RAISE EXCEPTION 'Task with id % does not exist', p_task_id;
    END IF;

    -- Check if the user has a permission to delete the task
    SELECT EXISTS (
        SELECT * 
        FROM um_user_site_role_permission usrp
        JOIN um_role_permission rp ON usrp.role_permission_id = rp.role_permission_id
        JOIN um_permission ON rp.permission_id = um_permission.permission_id
        WHERE usrp.user_id = p_user_id AND usrp.site_id = p_site_id AND um_permission.delete_access = TRUE
    ) INTO v_delete_access;

    -- If user does not have an access, it will raise an exception
    IF NOT v_delete_access THEN
        RAISE EXCEPTION 'User with id % does not have permission to delete this task % for site %', p_user_id, p_task_id, p_site_id;
    END IF;

    -- Delete the task from the um_task table
    DELETE FROM um_task WHERE task_id = p_task_id;
    RAISE NOTICE 'Notification with id % has been deleted', p_notification_id;
END;
$$ LANGUAGE plpgsql;