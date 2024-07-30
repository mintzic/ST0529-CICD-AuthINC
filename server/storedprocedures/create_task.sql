CREATE OR REPLACE PROCEDURE create_task(
    p_task_name VARCHAR,
    p_table_name VARCHAR,
    p_pk_name VARCHAR,
    p_payload JSONB,
    p_priority VARCHAR,
    p_task_by_user INT,
    p_site_id INT
)
LANGUAGE plpgsql
AS $$
DECLARE
    v_task_id INT;
    v_data_arr JSONB;
    v_create_access BOOLEAN;
    v_modified_payload JSONB := '{}'::JSONB;
    v_array_of_record_id INT[][] := '{}';
    v_content TEXT;
    v_index INT := 0; -- Initialize the index counter
    v_value JSONB;
    v_status_id INT;
BEGIN
    -- Check access permissions
    IF p_site_id IS NOT NULL AND p_task_by_user IS NOT NULL THEN
        SELECT p.create_access INTO v_create_access
        FROM um_permission p
        JOIN um_user_site_role_permission pt ON p.permission_id = pt.role_permission_id
        WHERE pt.user_id = p_task_by_user AND pt.site_id = p_site_id;
    ELSE
        v_create_access := TRUE;
    END IF;

    IF v_create_access THEN
        -- Extract existing content as TEXT
        v_content := COALESCE(p_payload->>'content', '');

        -- Initialize modified payload with task name and content
        v_modified_payload := jsonb_build_object(
            'task', p_task_name,
            'content', v_content
        );

        -- Initialize an empty JSONB array for 'data'
        v_modified_payload := jsonb_set(v_modified_payload, '{data}', '[]'::JSONB);

        -- Loop through the 'data' array and build the 2D array
        FOR v_data_arr IN SELECT * FROM jsonb_array_elements(p_payload->'data')
        LOOP
            -- Handle if the data element is a number or integer
            IF jsonb_typeof(v_data_arr) = 'number' THEN
                IF p_table_name = 'um_user' THEN
                    -- Format for 'um_user' table: [[value, null]]
                    v_modified_payload := jsonb_set(
                        v_modified_payload,
                        ARRAY['data', v_index::text],
                        jsonb_build_array(v_data_arr, NULL)
                    );
                    v_array_of_record_id := array_cat(
                        v_array_of_record_id,
                        ARRAY[ARRAY[v_data_arr::INT, NULL::INT]]
                    );
                    -- Increment the index
                    v_index := v_index + 1;
                ELSE
                    -- Format for other tables: [[null, value]]
                    v_modified_payload := jsonb_set(
                        v_modified_payload,
                        ARRAY['data', v_index::text],
                        jsonb_build_array(NULL, v_data_arr)
                    );
                    v_array_of_record_id := array_cat(
                        v_array_of_record_id,
                        ARRAY[ARRAY[NULL::INT, v_data_arr::INT]]
                    );
                    -- Increment the index
                    v_index := v_index + 1;
                END IF;
            ELSE
                -- Handle if the data element is an object or other types
                v_value := v_data_arr;

                -- Format for other tables: [[value, index]]
                v_modified_payload := jsonb_set(
                    v_modified_payload,
                    ARRAY['data', v_index::text],
                    jsonb_build_array(v_value, v_index)
                );
                v_array_of_record_id := array_cat(
                    v_array_of_record_id,
                    ARRAY[ARRAY[NULL::INT, v_index]]
                );
                -- Increment the index
                v_index := v_index + 1;
            END IF;
        END LOOP;

        -- Insert into um_task table
        INSERT INTO um_task (table_name, pk_name, payload_msg, priority, task_by_user)
        VALUES (p_table_name, p_pk_name, v_modified_payload, COALESCE(p_priority::priority_status, 'Low'::priority_status), p_task_by_user)
        RETURNING task_id INTO v_task_id;

        IF NOT EXISTS (SELECT 1 FROM um_status WHERE status_name = 'Pending') THEN
            INSERT INTO um_status (status_name) VALUES ('Pending') RETURNING status_id INTO v_status_id;
        ELSE
            SELECT status_id INTO v_status_id FROM um_status WHERE status_name = 'Pending';
        END IF;

        -- Call create_task_queue procedure
        CALL create_task_queue(v_task_id, v_array_of_record_id, v_status_id);

        -- Optionally call other procedures or log creation
        -- CALL log_creation(p_task_by_user, p_site_id, 'um_task', v_task_id);
    ELSE
        RAISE EXCEPTION 'Access Denied for user id: %', p_task_by_user;
    END IF;
END;
$$;