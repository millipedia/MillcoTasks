
/**
 * Sort order for decks in board
 * @param {*} deck 
 */
function deck_order(){
	
	// at the mo we only have board per page.
	// might be nice to have more than one at some point but....
	var board=document.getElementById('mt_board');

	var sort_order=Array();

		for (const child of board.children) {

			if(child.classList.contains('mt_deck')){
				sort_order.push(child.dataset.deck_id);
			}

		}


	fetch(`/millcotasks/decks/sort/`, {
		method: "POST",
		body: JSON.stringify({
			sort_order: sort_order,
			board_id: board.dataset.board_id
		  }),
		headers: {
		  "Content-Type": "application/json"
		}
	  }) 
	  .then(response => {
		if (!response.ok) {                                  // ***
		  throw new Error("HTTP error " + response.status);  // ***
		}                                                    // ***
		// ...use `response.json`, `response.text`, etc. here
	  })
	  .catch(error => {
		// ...handle/report error
	  });


}

/**
 * Sort cards in deck
 * @param {*} deck 
 */
function sort_order_update(deck){

	var sort_order=Array();

		for (const child of deck.children) {

			if(child.classList.contains('mt_task')){
				sort_order.push(child.dataset.task_id);
			}

		}

	fetch(`/millcotasks/tasks/sort/`, {
		method: "POST",
		body: JSON.stringify({
			sort_order: sort_order,
			deck_id: deck.dataset.deck_id
		  }),
		headers: {
		  "Content-Type": "application/json"
		}
	  }) 
	  .then(response => {
		if (!response.ok) {                                  // ***
		  throw new Error("HTTP error " + response.status);  // ***
		}                                                    // ***
		// ...use `response.json`, `response.text`, etc. here
	  })
	  .catch(error => {
		// ...handle/report error
	  });


}

/**
 * Paste, pick, and preview screenshots on a task card.
 * Guarded because the board markup and the admin scripts can both load this file.
 */
if (!window.mtTaskFilesBound) {
	window.mtTaskFilesBound = true;

	document.addEventListener('paste', function (event) {
		var board = document.getElementById('mt_board');
		if (!board || !event.target.closest || !board.contains(event.target)) return;

		var images = task_image_files(event.clipboardData);
		if (!images.length) return;

		var form = event.target.closest('.mt_edit_form');
		var task = event.target.closest('.mt_task');
		var taskId = 0;
		var editable = false;

		if (form) {
			var idInput = form.querySelector('[name="task_id"]');
			taskId = idInput ? parseInt(idInput.value, 10) : 0;
			editable = true;
		} else if (task) {
			taskId = parseInt(task.dataset.task_id, 10);
		}

		if (!taskId || taskId < 1) return;

		event.preventDefault();
		task_images_upload(taskId, images, editable);
	});

	document.addEventListener('click', function (event) {
		var link = event.target.closest('a.mt_task_file_link');
		if (!link) return;
		if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;

		var dialog = task_file_dialog();
		if (!dialog || typeof dialog.showModal !== 'function') return;

		event.preventDefault();
		var source = link.querySelector('img');
		var img = dialog.querySelector('img');
		img.alt = source ? source.alt : '';
		img.src = link.href;
		dialog.showModal();
	});
}

function task_image_files(clipboard) {
	var found = [];
	if (!clipboard) return found;

	if (clipboard.files && clipboard.files.length) {
		for (var i = 0; i < clipboard.files.length; i++) {
			if (clipboard.files[i].type.indexOf('image/') === 0) found.push(clipboard.files[i]);
		}
	}

	if (!found.length && clipboard.items) {
		for (var j = 0; j < clipboard.items.length; j++) {
			var item = clipboard.items[j];
			if (item.kind === 'file' && item.type.indexOf('image/') === 0) {
				var file = item.getAsFile();
				if (file) found.push(file);
			}
		}
	}

	return found;
}

function task_images_upload(taskId, images, editable) {
	var data = new FormData();
	images.forEach(function (file) {
		data.append('task_images[]', file);
	});
	if (editable) data.append('editable', '1');

	fetch('/millcotasks/file/add/' + taskId, {
		method: 'POST',
		body: data,
		credentials: 'same-origin'
	})
		.then(function (response) {
			if (!response.ok) throw new Error('upload failed');
			return response.text();
		})
		.then(function (html) {
			var wrap = document.createElement('div');
			wrap.innerHTML = html;
			var next = wrap.firstElementChild;
			if (!next || !next.classList.contains('mt_task_files')) return;

			if (!document.getElementById('mtef_' + taskId)) {
				var removeButtons = next.querySelectorAll('.mt_file_remove');
				for (var i = 0; i < removeButtons.length; i++) removeButtons[i].remove();
			}

			var current = document.getElementById('mt_files_' + taskId);
			if (current && current.parentNode) {
				current.replaceWith(next);
			} else {
				var task = document.getElementById('mt_task_' + taskId);
				if (!task) return;
				var actions = task.querySelector('.mt_task_actions');
				if (actions) actions.parentNode.insertBefore(next, actions);
				else task.appendChild(next);
			}
			if (window.htmx) window.htmx.process(next);
		})
		.catch(function () {});
}

function task_file_dialog() {
	var dialog = document.getElementById('mt_file_dialog');
	if (dialog) return dialog;

	dialog = document.createElement('dialog');
	dialog.id = 'mt_file_dialog';
	dialog.className = 'mt_file_dialog';

	var close = document.createElement('button');
	close.type = 'button';
	close.className = 'mt_file_dialog_close';
	close.textContent = 'Close';

	var img = document.createElement('img');
	img.alt = '';

	dialog.appendChild(close);
	dialog.appendChild(img);
	close.addEventListener('click', function () {
		dialog.close();
	});
	dialog.addEventListener('click', function (event) {
		if (event.target === dialog) dialog.close();
	});
	document.body.appendChild(dialog);

	return dialog;
}