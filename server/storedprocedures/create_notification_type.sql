CREATE OR REPLACE PROCEDURE create_notification_type (
    IN p_type_name TEXT,
    IN p_user_id INTEGER,
    IN p_site_id INTEGER
)
LANGUAGE plpgsql
AS $$
DECLARE
    v_create_access BOOLEAN;
    v_type_id INTEGER;
BEGIN
    SELECT p.create_access INTO v_create_access
    FROM um_permission p
    JOIN um_user_site_role_permission pt ON p.permission_id = pt.role_permission_id
    WHERE pt.user_id = p_user_id AND pt.site_id = p_site_id;

    IF v_create_access THEN
        IF NOT EXISTS (SELECT 1 FROM um_notification_type WHERE type_name = p_type_name) THEN
            INSERT INTO um_notification_type (type_name)
            VALUES (p_type_name)
            RETURNING type_id INTO v_type_id;
    
            CALL log_creation(p_user_id, p_site_id, 'um_notification_type', v_type_id);
        ELSE
            RAISE EXCEPTION 'Notification type already exists: %', p_type_name;
        END IF;
    ELSE
        RAISE EXCEPTION 'Access Denied for user id: %', p_user_id;
    END IF;
END;
$$;