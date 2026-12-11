alter function fedeep.require_owner(uuid, integer) security definer;
alter function fedeep.snapshot() security definer;
alter function fedeep.put_record(uuid, integer, text, boolean, integer, date, timestamptz, date) security definer;
alter function fedeep.set_bookmark(uuid, integer, text, boolean) security definer;
alter function fedeep.put_custom_set(uuid, integer, uuid, text, text[]) security definer;
alter function fedeep.delete_custom_set(uuid, integer, uuid) security definer;
alter function fedeep.import_local(uuid, uuid, jsonb) security definer;
alter function fedeep.delete_my_data() security definer;

revoke execute on function fedeep.require_owner(uuid, integer) from authenticated;
revoke insert, update, delete on all tables in schema fedeep from authenticated;
