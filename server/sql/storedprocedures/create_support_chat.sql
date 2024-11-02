CREATE OR REPLACE PROCEDURE create_support_chat(
    customer_id INT,
    temporary_id VARCHAR,
    support_id INT
)
LANGUAGE plpgsql
AS $$
DECLARE
    status_id INT;
BEGIN
    -- Check if customer exists
    -- Check both customer_id and temporary_id is NULL
    IF customer_id IS NULL AND temporary_id IS NULL THEN
        RAISE EXCEPTION 'Both customer_id and temporary_id cannot be NULL';
    END IF;

    -- Get the status ID for the status 'Pending'
    -- Check if the status exists. If it doesn't, create it
    SELECT id INTO status_id FROM um_status WHERE status_name = 'Pending';
    IF NOT FOUND THEN
        INSERT INTO um_status(status_name) VALUES('Pending') RETURNING id INTO status_id;
    END IF;

    -- Insert the chat into the database
    INSERT INTO um_support_chat(customer_id, temporary_id, support_id, status_id)
    VALUES(customer_id, temporary_id, support_id, status_id);
END;
$$;


