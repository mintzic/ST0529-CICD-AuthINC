CREATE OR REPLACE PROCEDURE create_task_queue(IN task_id INT, IN record_id INT, IN status_id INT)
AS $$
BEGIN
    -- Check if the task_id exists in the um_task table
    IF NOT EXISTS (SELECT * FROM um_task WHERE task_id = task_id) THEN
        RAISE EXCEPTION 'Task ID % does not exist', task_id;
    END IF;

    -- Check if the record_id exists in the um_record table
    IF NOT EXISTS (SELECT * FROM um_record WHERE record_id = record_id) THEN
        RAISE EXCEPTION 'Record ID % does not exist', record_id;
    END IF;
    
    -- Insert the new task queue entry
    INSERT INTO task_queue (task_id, record_id, status_id, updated_at) 
    VALUES (task_id, record_id, status_id, now());
END;
$$ LANGUAGE plpgsql;