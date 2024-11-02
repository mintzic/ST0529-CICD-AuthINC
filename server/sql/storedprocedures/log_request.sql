CREATE OR REPLACE PROCEDURE public.log_request(IN p_user_id integer, IN p_site_id integer, IN p_request_method character varying, IN p_user_ip character varying, IN p_user_os character varying, IN p_api_requested character varying, IN p_error_message jsonb DEFAULT NULL::jsonb, IN p_body jsonb DEFAULT NULL::jsonb, IN p_headers jsonb DEFAULT NULL::jsonb)
 LANGUAGE plpgsql
AS $procedure$
BEGIN
    INSERT INTO um_request_log (
        user_id,
        site_id,
        request_method,
        api_requested,
        user_ip,
        user_os,
        created_at,
        error_message,
        body,
        headers
    ) VALUES (
        p_user_id,
        p_site_id,
        p_request_method,
        p_api_requested,
        p_user_ip,
        p_user_os,
        CURRENT_TIMESTAMP,
        p_error_message, 
        p_body,
        p_headers
    );
END;
$procedure$
