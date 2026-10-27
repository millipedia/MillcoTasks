<?php

namespace ProcessWire;

/**
 * Attach uploaded images to a task and return the thumbnail strip.
 */

/** @var MillcoTasks $this */

$task_id = (int) $event->arguments('task_id');

if (!$this->can_use_tasks()) {
	echo 'not allowed';
	exit(0);
}

if ($task_id < 1 || !$this->task_from_id($task_id)) {
	echo 'missing task';
	exit(0);
}

$editable = (int) wire('input')->post('editable') === 1;
$errors = $this->files_add_uploads($task_id);

echo $this->files_markup($task_id, $editable, $errors);
exit(0);
