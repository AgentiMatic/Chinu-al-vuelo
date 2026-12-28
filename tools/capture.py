"""Local-only reconstruction. Inputs are authorized, overlapping photographs and
surveyed camera centres in a metric frame (X right, Y up, forward −Z).
Requires COLMAP with CUDA dense stereo, numpy and trimesh.
Each row of centres.txt is an image name and its X Y Z coordinates.
"""
from pathlib import Path
from subprocess import run
import argparse,shutil
def main():
 parser=argparse.ArgumentParser()
 parser.add_argument('images',type=Path)
 parser.add_argument('centres',type=Path)
 parser.add_argument('output',type=Path)
 args=parser.parse_args()
 if not shutil.which('colmap'):parser.error('Falta COLMAP en PATH')
 import trimesh
 images,refs,w=[i.resolve() for i in (args.images,args.centres,args.output)]
 if len(refs.read_text().splitlines())<3:parser.error('Hacen falta al menos tres centros no colineales')
 w.mkdir(parents=True,exist_ok=False)
 (w/'sparse').mkdir();(w/'aligned').mkdir()
 def col(command,**kw):
  run(['colmap',command]+[part for key,val in kw.items() for part in ['--'+key,str(val)]],cwd=w,check=True)
 col('feature_extractor',database_path='scene.db',image_path=images)
 col('exhaustive_matcher',database_path='scene.db')
 col('mapper',database_path='scene.db',image_path=images,output_path='sparse')
 col('model_aligner',input_path='sparse/0',output_path='aligned',ref_images_path=refs,ref_is_gps=0,alignment_type='custom',alignment_max_error=.4)
 col('image_undistorter',image_path=images,input_path='aligned',output_path='dense',output_type='COLMAP')
 col('patch_match_stereo',workspace_path='dense',workspace_format='COLMAP',**{'PatchMatchStereo.geom_consistency':'true'})
 col('stereo_fusion',workspace_path='dense',workspace_format='COLMAP',input_type='geometric',output_path='dense/fused.ply')
 col('poisson_mesher',input_path='dense/fused.ply',output_path='surface.ply')
 mesh=trimesh.load(w/'surface.ply',force='mesh')
 if len(mesh.faces)>230000:mesh=mesh.simplify_quadric_decimation(face_count=230000)
 mesh.export(w/'capture.glb')
if __name__=='__main__':main()
