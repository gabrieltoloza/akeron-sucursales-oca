
import { readFile, writeFile } from 'fs/promises';







const SUCURSALES_OCA = './sucursales.oca.json';
const SUCURSALES_FILTRADAS = './sucursales_filtradas.json';


const procesarJson = async () => {
    
    try {

        const result = await readFile(SUCURSALES_OCA, 'utf8')
        const jsonSucursales = JSON.parse(result)

        const sucursalesPorProvincia  = {};
        const sucursales = jsonSucursales.result[0]


        sucursales.forEach(suc => {
            if(suc.address_obj && suc.address_obj.province, suc.address_obj.city) {
                
                const provincia = suc.address_obj.province;
                const localidad = suc.address_obj.city;

                // Si la provincia no existe la creamos
                if(!sucursalesPorProvincia[provincia]) {
                    sucursalesPorProvincia[provincia] = {
                        provincia: provincia,
                        localidades: {}
                    }
                }


                // Si la localidad no existe en la provincia, la creamos
                if(!sucursalesPorProvincia[provincia].localidades[localidad]) {
                    sucursalesPorProvincia[provincia].localidades[localidad] = {
                        localidad: localidad,
                        sucursales: []
                    }
                }


                // Agregar la sucursal a la localidad correspondiente
                sucursalesPorProvincia[provincia].localidades[localidad].sucursales.push({
                    id: suc.id,
                    name: suc.name,
                    type: suc.type,
                    address_obj: suc.address_obj,
                    hours: suc.hours
                })


            }
        })


        // Convertir el objeto a la estructura de array deseada
        
        const resultado = Object.values(sucursalesPorProvincia).map(provincia => {
            return {
                provincia: provincia.provincia,
                localidades: Object.values(provincia.localidades)
            }
        })


        // Guardar el resultado en un nuevo archivo

        await writeFile(SUCURSALES_FILTRADAS, JSON.stringify(resultado, null, 4))
        
        console.log(`Total de provincias: ${resultado.length}`);

        let totalLocalidades = 0;
        let totalSucursales = 0;

        resultado.forEach(provincia => {
            totalLocalidades += provincia.localidades.length;

            provincia.localidades.forEach(localidad => {
                totalSucursales += localidad.sucursales.length;
            })
        })

        console.log(`Total de localidades: ${totalLocalidades}`);
        console.log(`Total de sucursales: ${totalSucursales}`);


    } catch (error) {
        console.log("Error al leer el archivo: ", error)
    }

}

procesarJson()