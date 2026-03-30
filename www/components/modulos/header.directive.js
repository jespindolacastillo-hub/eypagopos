'use strict';

angular.module('app.header', [])

/**
 * Directiva para header
 *
 * @author oreyes@virtualmarket.mx
 */
.directive('headTools', function() {
    return {
   		restrict: 'E',
		  template:

          '<div ng-repeat="option in settings.options" class="col-xs-{{settings.cols}} text-center" ng-click="headToolsFunction(option.param)">'+
            '<div class="col-xs-12">'+
              '<span style="font-family:Glyphter;font-size: 1.24em;color: #ff6b0b;">{{option.icon}}</span>'+
            '</div>'+
            '<div class="col-xs-12">'+
              '{{option.titulo}}'+
            '</div>'+
          '</div>'

    };
});
