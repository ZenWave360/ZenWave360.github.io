Esto es un review dictado: overview de los examples de Arcadia. 

Sobre la sección de Place Order Flow, no hace falta poner el fichero completo al principio, aunque esté colapsado, porque todos los enlaces que vienen a continuación tienen el "Navigate to Source" y se puede ver el fichero completo. 

La sección de systems del place order flow debería ser la última, porque eso se autogenera. Una vez que has creado todos los comandos y eventos, hay una funcionalidad dentro de tanto IntelliJ como Visual Studio Code para generar o actualizar la sección de systems. 

La parte más importante que un humano tiene que tener en cuenta es añadirle la etiqueta ZDL con las rutas al fichero físico y con las rutas al fichero HTTP. Puedes añadir varios valores en el @zdl(). 

Aunque el view sí que puede ser interesante ponerlo pronto, creo que las rules y los invariantes deberían venir después del propio flow. 

Estaría bien, en la introducción de cada uno de los módulos, un diagrama (ya sea de Mermaid, ya sea de PlantUML o de otra forma), en el que se vea la relación entre los módulos: cuál publica una API hacia afuera, qué módulos hay, con qué nombres y qué relación hay entre ellos. 

Aparte de la relación entre ellos, a lo mejor es más complicada porque va a haber enlaces con eventos y enlaces con llamadas directas. Pero, por lo menos, tener una cajita con el module y las cajitas dentro de qué bounded context tiene, creo que es interesante tanto para Java como para Kotlin. 

Creo que la sección de config y APIs es mucho menos importante que una sección con el modelo de datos de, por ejemplo, del order. No tiene sentido mostrar los rules del order si no hemos mostrado primero a cuál aplican esos rules. A lo mejor, no sé si será demasiado largo ponerlo en el mismo bloque. A lo mejor, en dos bloques distintos: este es el agregado y estas son sus rules. 

Y, en el caso de los microservicios, me parece que aplica lo mismo en cuanto a poner por lo menos el agregado y poner las cajitas con los microservicios arriba. 