CREATE OR REPLACE PROCEDURE create_task_queue(
    IN p_task_id INT, 
    IN p_array_of_record_id INT[][], 
    IN p_status_id INT
)
LANGUAGE plpgsql
AS $$
DECLARE
    v_record_id INT;
    v_user_id INT;
    i INT; -- Loop index for rows
BEGIN
    -- Iterate over each row of the 2D array
    FOR i IN 1..array_length(p_array_of_record_id, 1) LOOP
        -- Extract record_id and user_id from the current row
        v_user_id := p_array_of_record_id[i][1];
        v_record_id := p_array_of_record_id[i][2];

        -- Check if the task_id exists in um_task
        IF NOT EXISTS (SELECT 1 FROM um_task WHERE task_id = p_task_id) THEN
            RAISE EXCEPTION 'Task ID % does not exist', p_task_id;
        END IF;

        -- Insert into task_queue
        INSERT INTO um_task_queue (task_id, user_id, record_id, status_id) 
        VALUES (p_task_id, v_user_id, v_record_id, p_status_id);
    END LOOP;
END;
$$;