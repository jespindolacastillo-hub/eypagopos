'use strict';

angular.module('app.dialog', [])

/**
 * Directiva para mostrar dialog messages
 * 
 * @author oreyes@virtualmarket.mx
 */
.directive('dialog', function() {
    return {
   		restrict: 'A',
		template: '<div class="modal fade colorGeneral">'+
					'<div class="modal-dialog">'+
						'<div class="modal-content no-radius">'+
							'<div class="mod_header">'+
								'<div class="modal-header text-center">'+
									'<button type="button" class="close" data-dismiss="modal" aria-label="Close"><img src="img/{{$root.proyect}}/header/closeModal.svg" width="20vw" height="auto"></button>'+
									'<h4 class="modal-title ta_text" id="myModalLabel" style="font-weight: bold;">{{ dialogTitle }}</h4>'+
								'</div>'+
							'</div>'+

							'<div class="modal-body">'+
								'<div class="row text-center">'+
									'<div class="col-xs-12">'+
										'<p>{{ dialogText }}</p>'+
									'</div>'+
								'</div>'+
							'</div>'+

							'<div class="modal-footer" style="border:0;">'+
								'<div class="row">'+				
									'<div class="col-xs-12 text-center">'+
										'<button type="button" class="btn btn-primary btn-success-modal" data-dismiss="modal" style="border-radius: 0;color:#FFF;font-weight:bold;">ACEPTAR</button>'+
									'</div>'+
								'</div>'+
							'</div>'+				
						'</div>'+
					'</div>'+
				'</div>',
		transclude: true,
		replace:true,
		scope:{dialogVisible:'=', dialogTitle:'=', dialogText:'=', onShown:'&', onHide:'&'},   
		link: function postLink(scope, element, attrs){
			
			$(element).modal({
				show: false, 
				keyboard: attrs.keyboard, 
				backdrop: attrs.backdropdialog
			});

			scope.$watch(function(){return scope.dialogVisible;}, function(value){
				if(value == true){
					$(element).modal('show');
				}else{
					$(element).modal('hide');
				}
			});
			
			$(element).on('shown.bs.modal', function(){
				scope.$apply(function(){
					scope.dialogVisible = true;
					//scope.$parent[attrs.dialogVisible] = true;
				});
			});
			
			$(element).on('shown.bs.modal', function(){
				scope.$apply(function(){
					scope.onShown({});
				});
			});

			$(element).on('hidden.bs.modal', function(){
				scope.$apply(function(){
					scope.dialogVisible = false;
					scope.dialogTitle = null;
					scope.dialogText
					/*scope.$parent[attrs.dialogVisible] = false;
					scope.$parent[attrs.dialogTitle] = null;
					scope.$parent[attrs.dialogText] = null;*/
				});
			});
			
			$(element).on('hidden.bs.modal', function(){
				scope.$apply(function(){
					scope.onHide({});
				});
			});
		}
    };
})

/**
 * Directiva para mostrar mensaje de cargando y bloquear la pantalla.
 * 
 * @author oreyes@virtualmarket.mx
 */
.directive('loadDialog', function() {
    return {
   		restrict: 'A',
		template: '<div class="modal fade" data-backdrop="static" data-keyboard="false">'+
					'<div class="modal-dialog">'+
						'<div class="modal-content no-radius loading-content" style=" top: 45vh; background: none; color: #fff; font-size: 2em; box-shadow: none !important; border: 0; font-weight: 700;">'+
							'<div class="modal-body">'+
								'<div class="row text-center">'+
									'<div class="col-xs-12">'+
										'<label>Cargando...</label>'+
									'</div>'+
								'</div>'+
							'</div>'+	
						'</div>'+
					'</div>'+
				'</div>',
		transclude: true,
		replace:true,
		scope:{loadDialogVisible:'='},   
		link: function postLink(scope, element, attrs){
			console.log(element);
			$(element).modal({
				show: false, 
				keyboard: attrs.keyboard, 
				backdrop: attrs.backdropdialog
			});

			scope.$watch(function(){return scope.loadDialogVisible;}, function(value){
				if(value == true){
					$(element).modal('show', {backdrop: 'static', keyboard: false, closeOnEscape: false });
				}else{
					$(element).modal('hide');
				}
			});
			
			/*$(element).on('shown.bs.modal', function(){
				scope.$apply(function(){
					scope.loadDialogVisible = true;
					console.log("mostrarr directiva");
				});
			});

			$(element).on('hidden.bs.modal', function(){
				scope.$apply(function(){
					scope.loadDialogVisible = false;
					console.log("cerrar directiva");
				});
			});
			
			$(element).on('shown.bs.modal', function(){
				scope.$apply(function(){
					scope.onShown({});
				});
			});

			
			
			$(element).on('hidden.bs.modal', function(){
				scope.$apply(function(){
					scope.onHide({});
				});
			});*/
		}
    };
});