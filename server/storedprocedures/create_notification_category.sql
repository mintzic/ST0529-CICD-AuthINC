CREATE OR REPLACE PROCEDURE create_notification_category (
    IN p_category_type TEXT,
    IN p_user_id INTEGER,
    IN p_site_id INTEGER
)
LANGUAGE plpgsql
AS $$
DECLARE
    v_create_access BOOLEAN;
    v_site_id INTEGER;
    v_category_id INTEGER;
BEGIN
    -- Check if the user has access to create notification category in um_permission
    SELECT p.create_access, pt.site_id INTO v_create_access, v_site_id
    FROM um_permission p
    JOIN um_user_site_role_permission pt ON p.permission_id = pt.role_permission_id
    WHERE pt.user_id = p_user_id;

    IF v_site_id = p_site_id AND v_create_access THEN
        -- Check if the category_type is not valid
        IF NOT EXISTS (SELECT 1 FROM um_notification_category WHERE category_type = p_category_type) THEN
            -- Insert the notification category into the um_notification_category table
            INSERT INTO um_notification_category (category_type)
            VALUES (p_category_type)
            RETURNING category_id INTO v_category_id;
    
            -- Call the um_creation_log stored procedure to log the creation of the notification category
            CALL um_creation_log(p_user_id, p_site_id, 'um_notification_category', v_category_id);
        ELSE
            -- Raise an exception if the category_type already exists
            RAISE EXCEPTION 'Notification category already exists: %', p_category_type;
        END IF;
    ELSE
        -- Raise an exception if the user does not have create access
        RAISE EXCEPTION 'Access Denied for user id: %', p_user_id;
    END IF;
END;
$$;