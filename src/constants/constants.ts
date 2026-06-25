// Maps a Monday webhook event type to the path it should be delivered to on
// this server. The full URL is built at runtime from the LIVE_URL env var so
// it always points at the current deployment (see monday-controller).
const webhookEventPaths: Record<string, string> = {
  change_name: '/change-name',
  create_item: '/create-item',
  item_archived: '/item-archived',
  item_deleted: '/item-deleted',
  item_moved_to_any_group: '/item-moved-to-any-group',
  item_moved_to_specific_group: '/item-moved-to-specific-group',
  item_restored: '/item-restored',
  create_subitem: '/create-subitem',
  change_subitem_name: '/change-subitem-name',
  move_subitem: '/move-subitem',
  subitem_archived: '/subitem-archived',
  subitem_deleted: '/subitem-deleted',
  create_column: '/create-column',
  create_update: '/create-update',
  edit_update: '/edit-update',
  delete_update: '/delete-update',
  create_subitem_update: '/create-subitem-update',
  change_column_value: '/change-column-value',
  change_status_column_value: '/change-status-column-value',
  change_subitem_column_value: '/change-subitem-column-value',
  change_specific_column_value: '/change-specific-column-value',
};

export { webhookEventPaths };
