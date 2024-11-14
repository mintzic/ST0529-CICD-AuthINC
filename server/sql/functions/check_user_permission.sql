CREATE OR REPLACE FUNCTION check_user_permission(
    p_user_id INT,
    p_site_id INT,
    p_permission_array TEXT[] DEFAULT ARRAY[]::TEXT[],
    p_role_patterns TEXT[] DEFAULT ARRAY['superadmin', 'admin', 'manager'],
    p_check_mode TEXT DEFAULT 'ALL'
)
RETURNS BOOLEAN
LANGUAGE plpgsql
AS $$
DECLARE
    v_permission TEXT;
    v_has_permission BOOLEAN;
BEGIN
    -- Validate check mode
    IF upper(p_check_mode) NOT IN ('ALL', 'ANY') THEN
        RAISE EXCEPTION 'Invalid check mode: %. Must be either ALL or ANY', p_check_mode;
    END IF;

    -- Check if the user exists
    IF NOT EXISTS (SELECT 1 FROM um_user WHERE user_id = p_user_id) THEN
        RAISE EXCEPTION 'User with id % does not exist', p_user_id;
    END IF;

    -- Validate permissions if array is not empty
    IF array_length(p_permission_array, 1) > 0 THEN
        FOREACH v_permission IN ARRAY p_permission_array
        LOOP
            IF lower(v_permission) NOT IN ('read', 'create', 'update', 'delete') THEN
                RAISE EXCEPTION 'Invalid permission: %. Must be one of: read, create, update, delete', v_permission;
            END IF;
        END LOOP;
    END IF;

    -- If permission array is empty, just check for role
    IF array_length(p_permission_array, 1) IS NULL OR array_length(p_permission_array, 1) = 0 THEN
        RETURN EXISTS (
            SELECT 1
            FROM um_user_site_role_permission usr
            JOIN um_role_permission rp ON usr.role_permission_id = rp.role_permission_id
            JOIN um_role r ON rp.role_id = r.role_id
            WHERE usr.user_id = p_user_id 
            AND usr.site_id = p_site_id 
            AND EXISTS (
                SELECT 1 
                FROM unnest(p_role_patterns) pattern 
                WHERE lower(r.role_name) LIKE '%' || lower(pattern) || '%'
            )
        );
    END IF;

    -- Initialize permission check based on mode
    v_has_permission := CASE WHEN upper(p_check_mode) = 'ALL' THEN TRUE ELSE FALSE END;

    -- Check each permission in the array
    FOREACH v_permission IN ARRAY p_permission_array
    LOOP
        IF EXISTS (
            SELECT 1
            FROM um_user_site_role_permission usr
            JOIN um_role_permission rp ON usr.role_permission_id = rp.role_permission_id
            JOIN um_role r ON rp.role_id = r.role_id
            JOIN um_permission p ON rp.permission_id = p.permission_id
            WHERE usr.user_id = p_user_id 
            AND usr.site_id = p_site_id 
            AND EXISTS (
                SELECT 1 
                FROM unnest(p_role_patterns) pattern 
                WHERE lower(r.role_name) LIKE '%' || lower(pattern) || '%'
            )
            AND CASE 
                WHEN lower(v_permission) = 'read' THEN p.read_access
                WHEN lower(v_permission) = 'create' THEN p.create_access
                WHEN lower(v_permission) = 'update' THEN p.update_access
                WHEN lower(v_permission) = 'delete' THEN p.delete_access
                ELSE FALSE
            END
        ) THEN
            -- If ANY mode and we found a permission, we can return true immediately
            IF upper(p_check_mode) = 'ANY' THEN
                RETURN TRUE;
            END IF;
        ELSE
            -- If ALL mode and we're missing a permission, we can return false immediately
            IF upper(p_check_mode) = 'ALL' THEN
                RETURN FALSE;
            END IF;
        END IF;
    END LOOP;

    -- Return final result
    RETURN v_has_permission;
END;
$$;