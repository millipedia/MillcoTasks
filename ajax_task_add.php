<?php

namespace ProcessWire;

/**
 * 
 * Add a new task.
 * 
 * @var \ProcessWire\MillcoTasks $this
 * 
 */

$response='';

if(wire('input')->post('task_content')){

	$task_content=wire('input')->post('task_content');
	$deck_id=(int)wire('input')->post('deck_id');
	$board_id=(int)wire('input')->post('board_id');

	$task_id=$this->task_add($board_id,$deck_id,$task_content);

	$file_errors = $this->files_add_uploads((int) $task_id);

	// get the task back and grab the markup
	$task=$this->task_from_id($task_id);
	if(is_array($task)){
		$task['file_errors'] = $file_errors;
	}

	$response.=$this->task_markup($task);

	// and also add a new form;
	$response.= $this->task_form(-1,$board_id,$deck_id);



}else{
	$response='missing task content';
	// and also add a new form;
	$response.= $this->task_form(-1);

}

echo $response;
exit(0);
