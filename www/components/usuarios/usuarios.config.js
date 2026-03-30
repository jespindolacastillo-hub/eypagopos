'use strict';

angular.module('app.usuarios', ['ngRoute'])

/**
 * Rutas para el modulo de usuarios.
 * 
 * @author oreyes@virtualmarket.mx
 * @since 15/02/2017
 * 
 * Virtual Market S.A de C.V
 */
.config(['$routeProvider', function($routeProvider) {
    $routeProvider
    .when('/lista-usuarios',{
        templateUrl: 'components/usuarios/usuarios-lista.html',
        controller: 'UsuariosCtrl'
    })  
    .when('/registroUsuarios', {
        templateUrl: 'components/usuarios/registro.html',
        controller: 'UsuariosCtrl'
    })
    .when('/usuario/edicion/password', {
        templateUrl: 'components/usuarios/edicion/password.html',
        controller: 'UsuariosCtrl'
    });
}])
.constant('usuariosConstant',{
    'usuarioInactivo'    :  0,
    'sessionKey'         : 'sessionKey',
    'patternNumbers'     : /^[a-zA-Z0-9_-]+$/,
    'patternLetters'     : /^[a-zA-Z0-9]+$/
})

/**
 * Directiva vara verificar que los campos contraseña y confirmación coincidan.
 * 
 * @author oreyes@virtualmarket.mx
 * @since 15/02/2017
 */
.directive('passwordMatch', [function () {
    return {
        restrict: 'A',
        scope:true,
        require: 'ngModel',
        link: function (scope, elem , attrs,control) {
            var checker = function () {
                //get the value of the first password
                //console.log('attrs.ngModel', attrs.ngModel);
                var e1 = scope.$eval(attrs.ngModel); 
 
                //get the value of the other password  
                //console.log('attrs.passwordMatch', attrs.passwordMatch);
                var e2 = scope.$eval(attrs.passwordMatch);
                return e1 == e2;
            };
            scope.$watch(checker, function (n) {
                //set the form control to valid if both 
                //passwords are the same, else invalid
                control.$setValidity("unique", n);
            });
        }
    };
}])

/**
 * Directiva para el popover de la funcionalidad de recuperar contrasena.
 * 
 * @author oreyes@virtualmarket.mx
 * @since 17/02/2017
 */
.directive('bsPopover', [function() {
    return function(scope, element, attrs){
        element.find("button[rel=popover]").popover({ placement: 'bottom', html: 'true'});
    };
}])
/**
 * directiva para convertir a minusculas el txt de un input
 * @author oreyes@virtualmarket.mx
 * @since 07/03/2017
 */
.directive('lowercase', function() {
return {
    restrict: "A",
    require: "?ngModel",
    link: function(scope, element, attrs, ngModel) {

        //This part of the code manipulates the model
        ngModel.$parsers.push(function(input) {
            return input ? input.toLowerCase() : "";
        });

        //This part of the code manipulates the viewvalue of the element
        element.css("text-transform","lowercase");
    }
}});

/**
 * Filtro para contar los elementos de un array de objetos
 * @author oreyes@virtualmarket.mx
 * @since 07/02/2017
 */
app.filter('keyLength', function(){
    return function(input){
        if(!angular.isObject(input)){
            throw Error("Usage of non-objects with keylength filter!!")
        }
            return Object.keys(input).length;
    }
});
/**
 * filtro para parseo de fechas
 * @author oreyes@virtualmarket.mx
 */
app.filter('stringToDate',function ($filter){
    return function (ele,dateFormat){
        if(ele){
            return $filter('date')(new Date(ele),dateFormat);
        } else {
            return "";
        }
    }
});

/**
 * filtro para camelcase
 * @author oreyes@virtualmarket.mx
 */
app.filter('camelCase', function ()
{
    var camelCaseFilter = function ( input )
    {
        var words = input.split( ' ' );
        for ( var i = 0, len = words.length; i < len; i++ )
            words[i] = words[i].charAt( 0 ).toUpperCase() + words[i].slice( 1 );
        return words.join( ' ' );
    };
    return camelCaseFilter;
});