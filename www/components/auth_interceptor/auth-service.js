'use strict'

angular.module('interceptors.auth.service', []).service(
    'interceptorService', ['$injector','$rootScope','$location','$q', function($injector,$rootScope,$location,$q) {

        this.authenticate = function()
        {
            console.warn("entro al service authenticate");
            var instance = $injector.get("$modal").open({
              template: 'Login screen <alert type="warning">some message</alert>',
            });

            return instance.result;
        };

        //Funcion para traer los permisos a partir del usuario logueado
        this.loadingPermissions = function(isPromesa = false)
        {
          if(isPromesa)
            var deferred = $q.defer();
            //Function colbackSuccess del query
          var fSuccess = function(tx, rs) {
            $rootScope.urlDiscard = [];
            $rootScope.edicionInventarioPermiso = true;
            if(rs.rows.length>0){
              for (var i = 0; i < rs.rows.length; i++) {
                $rootScope.urlDiscard.push({
                  url:rs.rows.item(i).url,
                  dataHtml:rs.rows.item(i).data_html
                });
                if(rs.rows.item(i).id_modulo === "edicionInventario")
                $rootScope.edicionInventarioPermiso = false;
              }
              console.warn("*** location",$location.path());
              if($location.path() == '/lista-usuarios'){
                console.warn("*** location")
                $rootScope.$emit("CallgetUsersByTienda", {});
              }
            }
            $rootScope.$digest();
            if(isPromesa)
              deferred.resolve("Consulta de Permisos Exitoso");
          }

          var fError = function(err)
          {
            if(isPromesa)
              deferred.reject("Error al consultar tb_usuarios_modulos en la BD",err);
          }
          dbSql.makeInDB("SELECT mod.* FROM tb_usuarios_modulos um INNER JOIN tb_modulos mod USING(id_modulo) INNER JOIN (SELECT * FROM tb_usuarioVM where id in (select id from tb_tiendas_usuario where openSession = 'true')) uv on um.usuario = uv.usuario  WHERE um.ESTATUS = 'false'",[],fSuccess,fError);
          // return instance.result;
          if(isPromesa)
            return deferred.promise;
        };
 }]);
