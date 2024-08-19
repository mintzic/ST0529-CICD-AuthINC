CREATE OR REPLACE PROCEDURE create_task_queue(
    IN p_task_id INT, 
    IN p_array_of_record_id INT[][], 
    IN p_array_of_payload JSONB[],
    IN p_status_id INT
)
LANGUAGE plpgsql
AS $$
DECLARE
    v_record_id INT;
    v_user_id INT;
    i INT; -- Loop index for rows
BEGIN
    -- Check if the task_id exists in um_task
    IF NOT EXISTS (SELECT 1 FROM um_task WHERE task_id = p_task_id) THEN
        RAISE EXCEPTION 'Task ID % does not exist', p_task_id;
    END IF;
    
    -- Ensure both arrays are of the same length
    IF array_length(p_array_of_record_id, 1) <> array_length(p_array_of_payload, 1) THEN
        RAISE EXCEPTION 'Array lengths do not match';
    END IF;

    -- Iterate over each row of the 2D array
    FOR i IN 1..array_length(p_array_of_record_id, 1) LOOP
        -- Extract user_id and record_id from the current row
        v_user_id := p_array_of_record_id[i][1];
        v_record_id := p_array_of_record_id[i][2];

        -- Ensure payload is not null
        IF p_array_of_payload[i] IS NULL THEN
            RAISE EXCEPTION 'Payload cannot be null at index %', i;
        END IF;

        -- Insert into task_queue
        INSERT INTO um_task_queue (task_id, user_id, payload, record_id, status_id) 
        VALUES (p_task_id, v_user_id, p_array_of_payload[i], v_record_id, p_status_id);
    END LOOP;
END;
$$;
