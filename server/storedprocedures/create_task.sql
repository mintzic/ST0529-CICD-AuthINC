-- Active: 1721268757538@@ep-muddy-mountain-a1kkruj9.ap-southeast-1.aws.neon.tech@5432@authinc
CREATE OR REPLACE FUNCTION create_task(
    p_table_name VARCHAR,
    p_pk_name VARCHAR,
    p_payload JSON,
    p_priority VARCHAR,
    p_task_by_user INT,
    p_site_id INT,
    p_user_id INT
)
RETURNS INT
LANGUAGE plpgsql
AS $$
DECLARE
    v_task_id INT;
    v_create_access BOOLEAN;
BEGIN
    IF p_site_id IS NOT NULL AND p_user_id IS NOT NULL THEN
        SELECT p.create_access INTO v_create_access
        FROM um_permission p
        JOIN um_user_site_role_permission pt ON p.permission_id = pt.role_permission_id
        WHERE pt.user_id = p_user_id AND pt.site_id = p_site_id;
    ELSE
        v_create_access := TRUE;
    END IF;

    IF v_create_access THEN
        INSERT INTO um_task (table_name, pk_name, payload_msg, priority, task_by_user)
        VALUES (p_table_name, p_pk_name, p_payload, COALESCE(p_priority::priority_status, 'Low'::priority_status), p_task_by_user)
        RETURNING task_id INTO v_task_id;

        -- CALL log_creation(p_task_by_user, p_site_id, 'um_task', v_task_id);
    ELSE
        RAISE EXCEPTION 'Access Denied for user id: %', p_user_id;
    END IF;

    RETURN v_task_id;
END;
$$;