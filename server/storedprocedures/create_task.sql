CREATE OR REPLACE FUNCTION create_task(p_table_name VARCHAR, p_pk_name VARCHAR, p_payload JSON, p_priority ENUM DEFAULT 'Low', p_task_by_user INT)
RETURNS INT
AS $$
-- Declaring variables
DECLARE
    v_site_id INT;
    v_task_id INT;
BEGIN
    -- Check whether table exists or not 
    IF NOT EXISTS (SELECT * FROM information_schema.tables WHERE table_name = p_table_name) THEN
        RAISE EXCEPTION 'Table % does not exist', p_table_name;
    END IF;

    -- Extracting site id from the payload 
    v_site_id := (SELECT p_payload->>'site_id')::INT;

    -- Inserting the task into the um_task table and returning the task_id to the variable 
    INSERT INTO um_task (table_name, pk_name, payload, priority, task_by_user, created_at)
    VALUES (p_table_name, p_pk_name, p_payload, COALESCE(p_priority, 'Low'), p_task_by_user, now());
    RETURNING task_id INTO v_task_id;

    -- Call the um_creation_log stored procedure to log the creation of the task
    CALL um_creation_log(p_task_by_user, v_site_id, 'um_task', v_task_id);

    RETURN v_task_id;
END;
$$ LANGUAGE plpgsql;
