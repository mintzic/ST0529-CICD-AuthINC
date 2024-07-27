CREATE OR REPLACE PROCEDURE delete_task(
    IN p_task_id INT, 
    IN p_user_id INT, 
    IN p_site_id INT
)
LANGUAGE plpgsql
AS $$
DECLARE
    v_task_exists BOOLEAN;
    v_delete_access BOOLEAN;
    v_field_values RECORD;
    v_field_names TEXT[] := '{task_id, table_name, pk_name, payload_msg, priority, task_by_user, created_at}';
BEGIN
    -- Check whether the task exists or not
    SELECT EXISTS (SELECT 1 FROM um_task WHERE task_id = p_task_id) INTO v_task_exists;
    
    -- If not exist, it will raise an exception
    IF NOT v_task_exists THEN
        RAISE EXCEPTION 'Task with id % does not exist', p_task_id;
    END IF;

    -- Check if the user has a permission to delete the task
    SELECT p.delete_access INTO v_delete_access
    FROM um_permission p
    JOIN um_user_site_role_permission pt ON p.permission_id = pt.role_permission_id
    WHERE pt.user_id = p_user_id AND pt.site_id = p_site_id;

    -- If user does not have an access, it will raise an exception
    IF v_delete_access THEN
        -- Delete the task from the um_task table and get the deleted row
        DELETE FROM um_task WHERE task_id = p_task_id
        RETURNING 
            task_id, table_name, pk_name, payload_msg, priority, task_by_user, created_at
        INTO v_field_values;

        -- Call the delete log
        CALL log_deletion(p_user_id, p_site_id, 'um_task', p_task_id, v_field_names, ARRAY[
            v_field_values.task_id::INT,
            v_field_values.table_name::TEXT,
            v_field_values.pk_name::TEXT,
            v_field_values.payload_msg::JSONB,
            v_field_values.priority::TEXT,
            v_field_values.task_by_user::INT,
            v_field_values.created_at::TEXT
        ]);
    ELSE
        RAISE EXCEPTION 'User with id % does not have permission to delete this task % for site %', p_user_id, p_task_id, p_site_id;
    END IF;
END;
$$;