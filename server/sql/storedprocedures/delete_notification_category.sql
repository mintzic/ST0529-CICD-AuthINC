CREATE OR REPLACE PROCEDURE delete_notification_category(
    IN p_category_id INT,
    IN p_site_id INT,
    IN p_user_id INT
)
LANGUAGE plpgsql
AS $$
DECLARE
    v_category_exists BOOLEAN;
    v_in_use BOOLEAN;
    v_delete_access BOOLEAN;
    v_notification_category RECORD;
    v_field_names TEXT[] := ARRAY['category_id', 'category_name'];
    v_field_values TEXT[];
    v_index INT;
BEGIN
    -- Check whether the category exists
    SELECT EXISTS (SELECT 1 FROM um_notification_category WHERE category_id = p_category_id) 
    INTO v_category_exists;
    
    -- If it does not exist, raise an exception
    IF NOT v_category_exists THEN
        RAISE EXCEPTION 'Category with id % does not exist', p_category_id;
    END IF;

    -- Check if the category is in use
    SELECT EXISTS (SELECT 1 FROM um_notification_user_site WHERE category_id = p_category_id)
    INTO v_in_use;

    -- If the category is in use, raise an exception
    IF v_in_use THEN
        RAISE EXCEPTION 'Category with id % is in use and cannot be deleted', p_category_id;
    END IF;

    -- Check if the user's role is 'User_SuperAdmin'
    SELECT EXISTS (
        SELECT 1
        FROM um_user_site_role_permission usrp
        JOIN um_role_permission rp ON usrp.role_permission_id = rp.role_permission_id
        JOIN um_role r ON rp.role_id = r.role_id
        WHERE usrp.user_id = p_user_id AND r.role_name = 'User_SuperAdmin'
    ) INTO v_delete_access;

    -- Else check if the user is the owner or admin of the site
    IF NOT v_delete_access THEN
        SELECT EXISTS (
            SELECT 1
            FROM um_user_site_role_permission usrp
            JOIN um_role_permission rp ON usrp.role_permission_id = rp.role_permission_id
            JOIN um_role r ON rp.role_id = r.role_id
            WHERE usrp.user_id = p_user_id AND usrp.site_id = p_site_id AND r.role_name IN ('User_SiteAdmin', 'User_SiteOwner')
        ) INTO v_delete_access;
    END IF;

    -- If the user has access, delete the category and log the deletion
    IF v_delete_access THEN
        -- Delete the category from the um_notification_category table and get the deleted row
        DELETE FROM um_notification_category 
        WHERE category_id = p_category_id
        RETURNING 
            category_id, category_name
        INTO 
            v_notification_category;

        -- Extract field values into an array
        v_field_values := ARRAY[
            to_jsonb(v_notification_category.category_id)::TEXT,
            to_jsonb(v_notification_category.category_name)::TEXT
        ];

        -- Loop through fields and log each one
        FOR v_index IN 1..array_length(v_field_names, 1) LOOP
            CALL log_deletion(
                p_user_id::INT, 
                p_site_id::INT, 
                'um_notification_category'::VARCHAR, 
                p_category_id::VARCHAR, 
                v_field_names[v_index]::VARCHAR, 
                v_field_values[v_index]::JSONB
            );
        END LOOP;
    ELSE
        RAISE EXCEPTION 'User with id % does not have permission to delete this category % for site %', p_user_id, p_category_id, p_site_id;
    END IF;
END;
$$;
