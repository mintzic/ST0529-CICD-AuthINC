CREATE OR REPLACE PROCEDURE create_notification_category (
    IN p_category_type TEXT,
    IN p_user_id INTEGER,
    IN p_site_id INTEGER
)
LANGUAGE plpgsql
AS $$
DECLARE
    v_create_access BOOLEAN;
    v_category_id INTEGER;
BEGIN
    SELECT p.create_access INTO v_create_access
    FROM um_permission p
    JOIN um_user_site_role_permission pt ON p.permission_id = pt.role_permission_id
    WHERE pt.user_id = p_user_id AND pt.site_id = p_site_id;

    IF v_create_access THEN
        IF NOT EXISTS (SELECT 1 FROM um_notification_category WHERE category_type = p_category_type) THEN
            INSERT INTO um_notification_category (category_type)
            VALUES (p_category_type)
            RETURNING category_id INTO v_category_id;
    
            CALL log_creation(p_user_id, p_site_id, 'um_notification_category', v_category_id);
        ELSE
            RAISE EXCEPTION 'Notification category already exists: %', p_category_type;
        END IF;
    ELSE
        RAISE EXCEPTION 'Access Denied for user id: %', p_user_id;
    END IF;
END;
$$;