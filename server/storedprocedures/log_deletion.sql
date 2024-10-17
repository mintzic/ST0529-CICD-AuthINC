CREATE OR REPLACE PROCEDURE public.log_deletion(IN p_user_id integer, IN p_site_id integer, IN p_table_name character varying, IN p_record_id character varying, IN p_field_name character varying, IN p_value jsonb)
 LANGUAGE plpgsql
AS $procedure$
DECLARE
	v_log_id INT;
BEGIN
	-- Insert into deletion log
	INSERT INTO um_deletion_log (user_id, site_id, table_name, record_id, created_at)
	VALUES (p_user_id, p_site_id, p_table_name, p_record_id, CURRENT_TIMESTAMP)
	RETURNING log_id INTO v_log_id;

	-- Insert detail record
	INSERT INTO um_deletion_log_detail (log_id, field_name, old_value)
	VALUES (v_log_id, p_field_name, p_value);
END;
$procedure$