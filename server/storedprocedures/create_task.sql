CREATE OR REPLACE FUNCTION create_task(
    p_table_name VARCHAR,
    p_pk_name VARCHAR,
    p_payload JSON,
    p_priority VARCHAR DEFAULT 'Low',
    p_task_by_user INT,
    p_site_id INT,   -- Get current site_id
    p_user_id INT    -- Get current user_id
)
RETURNS INT
AS $$
-- Declaring variables
DECLARE
    v_task_id INT;
    v_create_access BOOLEAN;
BEGIN
    -- Check if the user has access to create a task in um_permission and insert into v_create_access
    SELECT p.create_access INTO v_create_access
    FROM um_permission p
    JOIN um_user_site_role_permission pt ON p.permission_id = pt.role_permission_id
    WHERE pt.user_id = p_user_id AND pt.site_id = p_site_id;

    -- Check permissions for the user
    IF v_create_access THEN
        -- Inserting the task into the um_task table and returning the task_id to the variable 
        INSERT INTO um_task (table_name, pk_name, payload_msg, priority, task_by_user)
        VALUES (p_table_name, p_pk_name, p_payload, COALESCE(p_priority, 'Low'), p_task_by_user)
        RETURNING task_id INTO v_task_id;

        -- Call the log_creation stored procedure to log the creation of the task
        PERFORM log_creation(p_task_by_user, p_site_id, 'um_task', v_task_id);

        RETURN v_task_id;
    ELSE
        -- Raise an exception if the user does not have create access
        RAISE EXCEPTION 'Access Denied for user id: %', p_user_id;
    END IF;
END;
$$ LANGUAGE plpgsql;