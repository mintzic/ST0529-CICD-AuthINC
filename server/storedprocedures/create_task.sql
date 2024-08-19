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
    v_array_of_payload JSONB[] := '{}';
    v_temp_payload JSONB;
    v_array_of_record_id INT[][] := '{}';
    v_index INT := 1; -- Initialize the index counter to 1
    v_value JSONB;
    v_status_id INT;
    v_secret_key TEXT := 'authinc2024';
BEGIN
    -- Ensure the pgcrypto extension is available
    CREATE EXTENSION IF NOT EXISTS pgcrypto;

    -- Loop through the 'data' array and build the 2D array
    FOR v_data_arr IN SELECT * FROM jsonb_array_elements(p_payload->'data')
    LOOP
        -- Initialize modified payload with task name and content
        v_temp_payload := jsonb_build_object(
            'content', COALESCE(p_payload->>'content', ''),
            'siteId', p_site_id,
            'template', COALESCE(p_payload->>'template', ''),
            'others', COALESCE(p_payload->'others', '{}')
        );

        -- Handle if the data element is a number or integer
        IF jsonb_typeof(v_data_arr) = 'number' THEN
            IF p_table_name = 'um_user' THEN
                -- Format for 'um_user' table: [null]
                v_temp_payload := jsonb_set(
                    v_temp_payload,
                    '{data}', jsonb_build_array(NULL)
                );
                v_array_of_record_id := array_cat(
                    v_array_of_record_id,
                    ARRAY[ARRAY[v_data_arr::INT, NULL::INT]]
                );
            ELSE
                -- Format for other tables: [null]
                v_temp_payload := jsonb_set(
                    v_temp_payload,
                    '{data}', jsonb_build_array(NULL)
                );
                v_array_of_record_id := array_cat(
                    v_array_of_record_id,
                    ARRAY[ARRAY[p_task_by_user::INT, v_data_arr::INT]]
                );
            END IF;
        ELSE
            -- Handle if the data element is an object or other types
            v_value := v_data_arr;

            -- Format for other tables: [value]
            v_temp_payload := jsonb_set(
                v_temp_payload,
                '{data}', jsonb_build_array(v_value)
            );
            v_array_of_record_id := array_cat(
                v_array_of_record_id,
                ARRAY[ARRAY[p_task_by_user::INT, NULL::INT]]
            );
        END IF;

        -- Encrypt the payload using PGP encryption and add it to the payload array
        v_array_of_payload[v_index] := jsonb_build_array(
            to_jsonb(
              encode(
                pgp_sym_encrypt(
                  v_temp_payload::TEXT,
                  v_secret_key,
                  'cipher-algo=aes256'
                ),
                'base64'
              )
            )
        );
        
        -- Increment the index
        v_index := v_index + 1;
    END LOOP;

    -- Insert into um_task table
    INSERT INTO um_task (task_name, table_name, pk_name, priority, task_by_user)
    VALUES (p_task_name, p_table_name, p_pk_name, COALESCE(p_priority::priority_status, 'Low'::priority_status), p_task_by_user)
    RETURNING task_id INTO v_task_id;

    -- Ensure that the 'Pending' status exists
    IF NOT EXISTS (SELECT 1 FROM um_status WHERE status_name = 'Pending') THEN
        INSERT INTO um_status (status_name) VALUES ('Pending') RETURNING status_id INTO v_status_id;
    ELSE
        SELECT status_id INTO v_status_id FROM um_status WHERE status_name = 'Pending';
    END IF;

    -- Call create_task_queue procedure
    CALL create_task_queue(v_task_id, v_array_of_record_id, v_array_of_payload, v_status_id);

    -- Call log_creation procedure
    CALL log_creation(p_task_by_user::INTEGER, p_site_id::INTEGER, 'um_task'::VARCHAR, v_task_id::VARCHAR);
END;
$$;

