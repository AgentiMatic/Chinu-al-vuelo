const T=require('three'),esbuild=require('esbuild')
esbuild.build({entryPoints:['tools/vendor.js'],nodePaths:[process.env.NODE_PATH],bundle:true,minify:true,outfile:'dist/kit.js',plugins:[{name:'shared',setup(b){
 b.onResolve({filter:/^three$/},()=>({path:'three',namespace:'shared'}))
 b.onLoad({filter:/.*/,namespace:'shared'},()=>({contents:Object.keys(T).map(k=>'export const '+k+'=window.THREE.'+k+';').join('')}))
}}]})
