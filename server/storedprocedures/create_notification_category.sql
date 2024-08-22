CREATE OR REPLACE PROCEDURE create_notification_category (
    IN p_category_name VARCHAR,
    IN p_user_id INTEGER,
    IN p_site_id INTEGER
)
LANGUAGE plpgsql
AS $$
DECLARE
    v_create_access BOOLEAN;
    v_category_id INTEGER;
BEGIN
    -- Check if the user's role is 'User_SuperAdmin'
    SELECT EXISTS (
        SELECT 1
        FROM um_user_site_role_permission usrp
        JOIN um_role_permission rp ON usrp.role_permission_id = rp.role_permission_id
        JOIN um_role r ON rp.role_id = r.role_id
        WHERE usrp.user_id = p_user_id AND r.role_name = 'User_SuperAdmin'
    ) INTO v_create_access;

    -- Else check if the user is the owner or admin of the site
    IF NOT v_create_access THEN
        SELECT EXISTS (
            SELECT 1
            FROM um_user_site_role_permission usrp
            JOIN um_role_permission rp ON usrp.role_permission_id = rp.role_permission_id
            JOIN um_role r ON rp.role_id = r.role_id
            WHERE usrp.user_id = p_user_id AND usrp.site_id = p_site_id AND r.role_name IN ('User_SiteAdmin', 'User_SiteOwner')
        ) INTO v_create_access;
    END IF;

    IF v_create_access THEN
        IF NOT EXISTS (SELECT 1 FROM um_notification_category WHERE category_name = p_category_name) THEN
            INSERT INTO um_notification_category (category_name)
            VALUES (p_category_name)
            RETURNING category_id INTO v_category_id;
    
            CALL log_creation(p_user_id::INTEGER, p_site_id::INTEGER, 'um_notification_category'::VARCHAR, v_category_id::VARCHAR);
        ELSE
            RAISE EXCEPTION 'Notification category already exists: %', p_category_name;
        END IF;
    ELSE
        RAISE EXCEPTION 'Access Denied in create category for user id: %', p_user_id;
    END IF;
END;
$$;