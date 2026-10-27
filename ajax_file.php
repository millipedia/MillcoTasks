<?php

namespace ProcessWire;

/**
 * Send a task image, or its thumbnail, to someone who can use the board.
 */

/** @var MillcoTasks $this */

$file_id = (int) $event->arguments('file_id');
$thumb = isset($thumb) && $thumb;

$this->file_send($file_id, $thumb);
exit(0);
