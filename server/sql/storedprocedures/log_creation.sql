CREATE OR REPLACE PROCEDURE public.log_creation(IN p_user_id integer, IN p_site_id integer, IN p_table_name character varying, IN p_record_id character varying)
 LANGUAGE plpgsql
AS $procedure$
BEGIN
	INSERT INTO um_creation_log (user_id, site_id, table_name, record_id, created_at)
	VALUES (p_user_id, p_site_id, p_table_name, p_record_id, CURRENT_TIMESTAMP);
END;
$procedure$
