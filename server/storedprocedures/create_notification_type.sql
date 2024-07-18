CREATE OR REPLACE PROCEDURE create_notification_type (
    IN p_type_name TEXT,
    IN p_user_id INTEGER,
    IN p_site_id INTEGER
)
LANGUAGE plpgsql
AS $$
DECLARE
    v_type_id INTEGER;
BEGIN
    -- Check if the type_name is not valid
    IF NOT EXISTS (SELECT 1 FROM um_notification_type WHERE type_name = p_type_name) THEN
        -- Insert the notification type into the um_notification_type table
        INSERT INTO um_notification_type (type_name)
        VALUES (p_type_name)
        RETURNING type_id INTO v_type_id;

        -- Call the um_creation_log stored procedure to log the creation of the notification type
        CALL um_creation_log(p_user_id, p_site_id, 'um_notification_type', v_type_id);
    ELSE
        -- Raise an exception if the type_name already exists
        RAISE EXCEPTION 'Notification type already exists: %', p_type_name;
    END IF;
END;
$$;