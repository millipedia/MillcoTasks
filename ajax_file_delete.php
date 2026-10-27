<?php

namespace ProcessWire;

/**
 * Remove one image from a task and return the thumbnail strip.
 */

/** @var MillcoTasks $this */

$file_id = (int) $event->arguments('file_id');

if (!$this->can_use_tasks()) {
	echo 'not allowed';
	exit(0);
}

$file = $this->file_from_id($file_id);
if (!$file) {
	echo 'not found';
	exit(0);
}

$task_id = (int) $file['task_id'];
$this->file_delete($file_id);

echo $this->files_markup($task_id, true);
exit(0);
