CREATE OR REPLACE FUNCTION check_user_permission(
    p_user_id INT,
    p_site_id INT,
    p_permission_array TEXT[],
    p_role_patterns TEXT[] DEFAULT ARRAY['superadmin', 'admin', 'manager']
)
RETURNS BOOLEAN
LANGUAGE plpgsql
AS $$
DECLARE
    v_permission TEXT;
    v_role_pattern TEXT;
    v_role_check TEXT := '';
BEGIN
    -- Check if the user exists
    IF NOT EXISTS (SELECT 1 FROM um_user WHERE user_id = p_user_id) THEN
        RAISE EXCEPTION 'User with id % does not exist', p_user_id;
    END IF;

    -- Check if the permission array is empty
    IF array_length(p_permission_array, 1) IS NULL THEN
        RAISE EXCEPTION 'Permission array is empty';
    END IF;

    -- Build the role pattern check dynamically
    FOREACH v_role_pattern IN ARRAY p_role_patterns
    LOOP
        IF v_role_check <> '' THEN
            v_role_check := v_role_check || ' OR ';
        END IF;
        v_role_check := v_role_check || format('lower(r.role_name) LIKE ''%%%s%%''', lower(v_role_pattern));
    END LOOP;

    -- For each permission in the array
    FOREACH v_permission IN ARRAY p_permission_array
    LOOP
        -- Check if any of the user's roles match our criteria
        RETURN EXISTS (
            SELECT 1
            FROM um_user_site_role_permission usr
            JOIN um_role_permission rp ON usr.role_permission_id = rp.role_permission_id
            JOIN um_role r ON rp.role_id = r.role_id
            WHERE usr.user_id = p_user_id 
            AND usr.site_id = p_site_id 
            AND (' || v_role_check || ')
        );
    END LOOP;

    RETURN FALSE;
END;
$$;