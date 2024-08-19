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
    v_task RECORD;
    v_field_names TEXT[] := ARRAY['task_id', 'task_name', 'table_name', 'pk_name', 'priority', 'task_by_user', 'created_at'];
    v_field_values TEXT[];
    v_index INT;
BEGIN
    -- Check whether the task exists
    SELECT EXISTS (SELECT 1 FROM um_task WHERE task_id = p_task_id) INTO v_task_exists;
    
    -- If it does not exist, raise an exception
    IF NOT v_task_exists THEN
        RAISE EXCEPTION 'Task with id % does not exist', p_task_id;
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

    -- If user does not have access, raise an exception
    IF v_delete_access THEN
        DELETE FROM um_task_queue WHERE task_id = p_task_id;
        -- Delete the task from the um_task table and get the deleted row
        DELETE FROM um_task WHERE task_id = p_task_id
        RETURNING 
            task_id, task_name, table_name, pk_name, priority, task_by_user, created_at
        INTO 
            v_task;

        -- Extract field values into an array
        v_field_values := ARRAY[
            to_jsonb(v_task.task_id)::TEXT,
            to_jsonb(v_task.task_name)::TEXT,
            to_jsonb(v_task.table_name)::TEXT,
            to_jsonb(v_task.pk_name)::TEXT,
            to_jsonb(v_task.priority)::TEXT,
            to_jsonb(v_task.task_by_user)::TEXT,
            to_jsonb(v_task.created_at)::TEXT
        ];

        -- Loop through fields and log each one
        FOR v_index IN 1..array_length(v_field_names, 1) LOOP
            CALL log_deletion(
                p_user_id::INT, 
                p_site_id::INT, 
                'um_task'::VARCHAR, 
                p_task_id::VARCHAR, 
                v_field_names[v_index]::VARCHAR, 
                v_field_values[v_index]::JSONB
            );
        END LOOP;
    ELSE
        RAISE EXCEPTION 'User with id % does not have permission to delete this task % for site %', p_user_id, p_task_id, p_site_id;
    END IF;
END;
$$;